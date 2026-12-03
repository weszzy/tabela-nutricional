"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useForm, useWatch, Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, FileText, Info, ChefHat, Scale, AlertCircle } from "lucide-react";
import { toast } from "sonner";

import { useExport } from "@/hooks/useExport";

import { nutriSchema, NutriFormData, NutriFormInput } from "@/lib/schema";
import { aggregateProduct, canUseAggregate, canUseLayout, combineProducts, layouts, prepareLabelData, type AggregateProduct, type LabelLayout } from "@/lib/label-layout";
import { DEFAULT_PRINT_SETTINGS, PRINT_DENSITIES, measureLabel, parsePrintDimension, rasterSize, resolvePrintGeometry, type CssSize, type PrintDpi, type PrintGeometry } from "@/lib/print-geometry";
import { AggregateNutritionalTable, NutritionalTable } from "@/components/NutritionalTable";
import { FrontLabel, MultipleFrontLabel } from "@/components/FrontLabel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function Home() {
  const [layout, setLayout] = useState<LabelLayout>("vertical");
  const [compactationInsufficient, setCompactationInsufficient] = useState(false);
  const { exportPNG, exportPDF, exportSVG, isExporting } = useExport();
  const [dpi, setDpi] = useState<PrintDpi>(DEFAULT_PRINT_SETTINGS.dpi);
  const [customPage, setCustomPage] = useState(false);
  const [widthText, setWidthText] = useState("");
  const [heightText, setHeightText] = useState("");
  const [measured, setMeasured] = useState<CssSize | null>(null);
  const [packagingMode, setPackagingMode] = useState<"single" | "distinct" | "identical" | "combined">("single");
  const aggregateMode = packagingMode === "distinct";
  const identicalMode = packagingMode === "identical";
  const combinedMode = packagingMode === "combined";
  const multipleItemsMode = aggregateMode || combinedMode;
  const [combinedUnit, setCombinedUnit] = useState<"" | "g" | "ml">("");
  const [combinedQuantity, setCombinedQuantity] = useState("");
  const [combinedMeasure, setCombinedMeasure] = useState("");
  const [aggregateName, setAggregateName] = useState("");
  const [aggregateItems, setAggregateItems] = useState<AggregateProduct[]>([]);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);

  const form = useForm<NutriFormInput, unknown, NutriFormData>({
    resolver: zodResolver(nutriSchema),
    defaultValues: {
      porcaoQtd: "",
      porcaoUnidade: "g" as const,
      medidaCaseira: "",
      porcoesPorEmbalagem: "",
      valorEnergetico: "",
      carboidratos: "",
      acucaresTotais: "",
      acucaresAdicionados: "",
      proteinas: "",
      gordurasTotais: "",
      gordurasSaturadas: "",
      gordurasTrans: "",
      fibrasAlimentares: "",
      sodio: "",
    },
    mode: "onChange",
  });

  const parsed = nutriSchema.safeParse(useWatch({ control: form.control }));
  const [snapshot, setSnapshot] = useState<{ data: NutriFormData; layout: LabelLayout } | { aggregate: AggregateProduct[] } | null>(null);
  const exportLock = useRef(false);
  const prepared = parsed.success ? prepareLabelData(parsed.data) : null;
  const combined = combinedMode ? combineProducts(aggregateItems, { unit: combinedUnit, quantity: combinedQuantity, measure: combinedMeasure }) : null;
  const mixedUnits = new Set(aggregateItems.map(item => item.data.porcaoUnidade)).size > 1;
  const singleSnapshot = snapshot && "data" in snapshot ? snapshot : null;
  const aggregateSnapshot = snapshot && "aggregate" in snapshot ? snapshot.aggregate : null;
  const data = singleSnapshot?.data ?? (combinedMode ? combined?.data ?? null : prepared && parsed.success ? parsed.data : null);
  const eligible = canUseLayout(layout, compactationInsufficient);
  const busy = snapshot !== null || isExporting;
  const aggregate = aggregateSnapshot ?? aggregateItems;
  const aggregateReady = canUseAggregate(aggregate, aggregateMode);
  const hasTable = aggregateMode ? aggregateReady : data !== null;
  const visibleLayout = aggregateMode ? "aggregate" : singleSnapshot?.layout ?? layout;
  const ready = aggregateMode ? aggregateReady && editingProduct === null : !!data && eligible && (!combinedMode || editingProduct === null);

  const pendingProduct = multipleItemsMode && parsed.success ? aggregateProduct(aggregateName, parsed.data) : null;
  const addAggregateProduct = () => {
    const item = aggregateProduct(aggregateName, form.getValues());
    if (!item) return;
    const next = editingProduct === null ? [...aggregateItems, item] : aggregateItems.map(product => product.name === editingProduct ? item : product);
    if (next.length > 1 && !canUseAggregate(next, true)) {
      toast.error("Use um nome distinto para cada alimento.");
      return;
    }
    setAggregateItems(next);
    setCombinedQuantity("");
    setCombinedUnit("");
    setCombinedMeasure("");
    setAggregateName("");
    setEditingProduct(null);
  };

  useEffect(() => {
    if (!hasTable || typeof ResizeObserver === "undefined") return;
    const element = document.getElementById("tabela-export");
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const size = measureLabel(element);
      setMeasured(previous => previous?.width === size.width && previous.height === size.height ? previous : size);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasTable, visibleLayout]);

  const width = parsePrintDimension(widthText);
  const height = parsePrintDimension(heightText);
  const page = customPage && width !== null && height !== null ? { widthMm: width, heightMm: height } : null;
  const pageValid = !customPage || page !== null;
  let printError = pageValid ? "" : "Informe largura e altura válidas em milímetros.";
  let rasterError = "";
  let geometry: PrintGeometry | null = null;
  if (hasTable && measured && pageValid) {
    try {
      geometry = resolvePrintGeometry(measured, page);
    } catch (error) {
      printError = error instanceof Error ? error.message : "Dimensões inválidas.";
    }
    if (geometry) {
      try {
        rasterSize(geometry.page, dpi);
      } catch (error) {
        rasterError = error instanceof Error ? error.message : "Resolução inválida.";
      }
    }
  }
  const exportDisabled = busy || !ready || !!printError;
  const formatMm = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

  const handleExport = async (format: "PNG" | "PDF" | "SVG") => {
    if (exportLock.current) return;
    if (printError || (format !== "SVG" && rasterError)) return;
    if (aggregateMode) {
      if (editingProduct !== null || !canUseAggregate(aggregateItems, true)) return;
      exportLock.current = true;
      try {
        flushSync(() => setSnapshot({ aggregate: aggregateItems }));
        const exporter = { PNG: exportPNG, PDF: exportPDF, SVG: exportSVG }[format];
        await exporter("tabela-export", `tabela-agregada.${format.toLowerCase()}`, { page, dpi });
        toast.success(`${format} exportado com sucesso!`);
      } catch (err) {
        toast.error(`Erro ao exportar ${format}`, { description: err instanceof Error ? err.message : "Erro desconhecido" });
      } finally {
        setSnapshot(null);
        exportLock.current = false;
      }
      return;
    }
    const result = nutriSchema.safeParse(combinedMode ? combined?.data : form.getValues());
    if (!result.success) {
      if (!combinedMode) await form.trigger();
      return;
    }
    if (combinedMode && editingProduct !== null) return;
    const labelData = prepareLabelData(result.data);
    if (!labelData || !canUseLayout(layout, compactationInsufficient)) return;
    exportLock.current = true;
    try {
      flushSync(() => setSnapshot({ data: result.data, layout }));
      const name = result.data.medidaCaseira.replace(/[<>:"/\\|?*]/g, "-").slice(0, 100);
      const filename = `tabela-${combinedMode ? "combinada" : name}.${format.toLowerCase()}`;
      const exporter = { PNG: exportPNG, PDF: exportPDF, SVG: exportSVG }[format];
      await exporter("tabela-export", filename, { page, dpi });
      toast.success(`${format} exportado com sucesso!`, { description: `Arquivo ${filename} foi baixado.` });
    } catch (err) {
      toast.error(`Erro ao exportar ${format}`, {
        description: err instanceof Error ? err.message : "Erro desconhecido",
      });
    } finally {
      setSnapshot(null);
      exportLock.current = false;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">

      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 text-white p-1.5 rounded-md">
              <Scale className="w-5 h-5" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">
              Gerador Nutricional <span className="text-slate-400 font-normal text-sm ml-1">v1.0</span>
            </h1>
          </div>
          <a
            href="https://www.in.gov.br/en/web/dou/-/resolucao-de-diretoria-colegiada-rdc-n-429-de-8-de-outubro-de-2020-282070599"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-green-700 bg-green-50 px-3 py-1.5 rounded-full border border-green-200 hover:bg-green-100 hover:border-green-300 transition-all cursor-pointer flex items-center gap-1.5"
            title="Ler a norma completa no Diário Oficial"
          >
            RDC 429/2020 — referência
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-32">
        <Form {...form}>
          <form onSubmit={(event) => event.preventDefault()} onChange={() => { void form.trigger(); }} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* --- FORMULÁRIO --- */}
            <fieldset disabled={busy} className="min-w-0 lg:col-span-7 space-y-6">

              <div className="space-y-1 mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Dados do Alimento</h2>
                <p className="text-slate-500 text-sm">Preencha as informações para calcular a tabela automaticamente.</p>
              </div>

              {/* CONFIGURAÇÃO DA PORÇÃO */}
              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <ChefHat className="w-5 h-5 text-slate-500" />
                    <CardTitle className="text-base font-semibold text-slate-700">Definição da Porção</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6 grid gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField control={form.control} name="porcaoQtd" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantidade</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value ?? ''} type="text" inputMode="decimal" className="bg-slate-50 border-slate-200 focus:bg-white transition-all" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="porcaoUnidade" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unidade</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={busy}>
                          <FormControl><SelectTrigger className="bg-slate-50 border-slate-200"><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent><SelectItem value="g">Gramas (g)</SelectItem><SelectItem value="ml">Mililitros (ml)</SelectItem></SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="porcoesPorEmbalagem" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Porções/Emb.</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value ?? ''} type="text" inputMode="decimal" className="bg-slate-50 border-slate-200" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <p className="text-xs text-slate-600">Informe a porção de referência da categoria e o número bruto de porções na embalagem, sem arredondar. Até duas porções de referência, a declaração será calculada para o conteúdo total da embalagem individual.</p>
                  <FormField control={form.control} name="medidaCaseira" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Medida Caseira (Texto)</FormLabel>
                      <FormControl><Input {...field} value={field.value ?? ''} placeholder="Ex: 1 fatia, 2 biscoitos..." className="bg-slate-50 border-slate-200" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </CardContent>
              </Card>

              {/* CARD 2: MACRONUTRIENTES */}
              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Info className="w-5 h-5 text-slate-500" />
                    <CardTitle className="text-base font-semibold text-slate-700">Composição Nutricional</CardTitle>
                  </div>
                  <CardDescription>Informe os valores referentes à porção definida acima.</CardDescription>
                </CardHeader>

                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Esquerda */}
                    <div className="space-y-6">
                      <InputNumber label="Valor Energético (kcal)" name="valorEnergetico" control={form.control} highlight />
                      <Separator />
                      <div className="space-y-3">
                        <InputNumber label="Carboidratos (g)" name="carboidratos" control={form.control} />
                        <div className="pl-4 border-l-2 border-slate-100 space-y-3 ml-1">
                          <InputNumber label="Açúcares Totais (g)" name="acucaresTotais" control={form.control} sub />
                          <InputNumber label="Açúcares Adic. (g)" name="acucaresAdicionados" control={form.control} sub />
                        </div>
                      </div>
                      <Separator />
                      <InputNumber label="Fibras Alimentares (g)" name="fibrasAlimentares" control={form.control} />
                    </div>

                    {/* Direita */}
                    <div className="space-y-6">
                      <InputNumber label="Proteínas (g)" name="proteinas" control={form.control} />
                      <Separator />
                      <div className="space-y-3">
                        <InputNumber label="Gorduras Totais (g)" name="gordurasTotais" control={form.control} />
                        <div className="pl-4 border-l-2 border-slate-100 space-y-3 ml-1">
                          <InputNumber label="Gorduras Saturadas (g)" name="gordurasSaturadas" control={form.control} sub />
                          <InputNumber label="Gorduras Trans (g)" name="gordurasTrans" control={form.control} sub />
                        </div>
                      </div>
                      <Separator />
                      <InputNumber label="Sódio (mg)" name="sodio" control={form.control} />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-slate-800">Embalagem múltipla</CardTitle>
                  <CardDescription>Escolha o enquadramento aplicável às unidades da embalagem (RDC 429, arts. 13, 15 e 20).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={aggregateMode} onChange={event => setPackagingMode(event.target.checked ? "distinct" : "single")} />Confirmo que a embalagem contém alimentos distintos que não exigem consumo conjunto, no perfil de alimentos em geral.</label>
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={identicalMode} onChange={event => setPackagingMode(event.target.checked ? "identical" : "single")} />Confirmo que a embalagem contém somente unidades de mesma natureza e valor nutricional.</label>
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={combinedMode} onChange={event => setPackagingMode(event.target.checked ? "combined" : "single")} />Confirmo que a embalagem contém alimentos distintos que exigem consumo conjunto, no perfil de alimentos em geral.</label>
                  {identicalMode && <p className="text-xs text-slate-600">Informe a composição por porção de referência e o número de porções na embalagem externa. A composição por 100 g/ml é comum a todas as unidades; avalie os painéis da unidade e do conjunto separadamente. Para a tabela da unidade, informe suas próprias porções por embalagem.</p>}
                  {multipleItemsMode && <>
                    <p className="text-xs text-slate-600">Preencha os dados da embalagem de cada unidade acima, identifique o alimento e adicione à tabela. Repita para os demais alimentos. Os valores adicionados são cópias dos dados preenchidos.</p>
                    <label className="block space-y-1 text-sm font-medium">Nome do alimento<Input value={aggregateName} onChange={event => setAggregateName(event.target.value)} maxLength={120} placeholder="Ex.: biscoito de aveia" /></label>
                    <Button type="button" variant="outline" disabled={!pendingProduct} onClick={addAggregateProduct} className="w-full">{editingProduct === null ? "Adicionar alimento à tabela" : "Salvar alterações do alimento"}</Button>
                    {editingProduct !== null && <Button type="button" variant="ghost" onClick={() => { setEditingProduct(null); setAggregateName(""); }} className="w-full">Cancelar edição</Button>}
                    {aggregateItems.length > 0 && <ul className="space-y-2">{aggregateItems.map(item => <li key={item.name} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2 text-sm"><span className="min-w-0 break-words">{item.name}</span><div className="flex gap-1"><Button type="button" size="sm" variant="ghost" aria-label={`Editar ${item.name}`} disabled={editingProduct !== null} onClick={() => { form.reset(item.data); setAggregateName(item.name); setEditingProduct(item.name); }}>Editar</Button><Button type="button" size="sm" variant="ghost" aria-label={`Remover ${item.name}`} disabled={editingProduct !== null} onClick={() => { setAggregateItems(previous => previous.filter(product => product.name !== item.name)); setCombinedQuantity(""); setCombinedUnit(""); setCombinedMeasure(""); }}>Remover</Button></div></li>)}</ul>}
                    <p role="status" className="text-xs text-slate-600">{aggregateItems.length} alimento(s) adicionado(s). Adicione pelo menos dois para gerar a tabela {combinedMode ? "combinada" : "agregada"}.</p>
                    {combinedMode && <div className="space-y-3 rounded-md border p-3">
                      <p className="text-xs text-slate-600">A porção combinada soma as porções declaradas de cada produto. Este cálculo considera uma unidade de cada alimento e requer números de porções compatíveis. Confirme a quantidade real na embalagem externa.</p>
                      {mixedUnits && <><label className="block space-y-1 text-sm font-medium">Unidade da porção combinada<select className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" value={combinedUnit} onChange={event => { setCombinedUnit(event.target.value as "" | "g" | "ml"); setCombinedQuantity(""); }}><option value="">Selecione</option><option value="g">Gramas (g)</option><option value="ml">Mililitros (ml)</option></select></label><label className="block space-y-1 text-sm font-medium">Quantidade total medida da porção combinada<Input inputMode="decimal" value={combinedQuantity} onChange={event => setCombinedQuantity(event.target.value)} /></label></>}
                      {aggregateItems.some(item => item.data.porcoesPorEmbalagem > 2) && <label className="block space-y-1 text-sm font-medium">Medida caseira da porção combinada<Input value={combinedMeasure} onChange={event => setCombinedMeasure(event.target.value)} placeholder="Ex.: 1 conjunto" /></label>}
                      {combined?.error && <p role="status" className="text-xs text-slate-700">{combined.error}</p>}
                    </div>}
                    <p className="text-xs text-slate-600">Ao alterar os alimentos, a avaliação frontal deve ser refeita.</p>
                  </>}
                </CardContent>
              </Card>
              {aggregateMode ? <MultipleFrontLabel key={JSON.stringify(aggregateItems)} products={aggregateItems} /> : identicalMode ? (parsed.success ? <MultipleFrontLabel key={JSON.stringify(parsed.data)} identical products={[{ name: "Unidades idênticas", data: parsed.data }]} /> : <p role="status" className="text-sm text-slate-600">Preencha a composição válida para avaliar a rotulagem frontal das unidades idênticas.</p>) : combinedMode ? <div className="space-y-4"><p className="text-xs text-slate-600">Avalie cada unidade e a combinação na embalagem externa (RDC 429, art. 20, § 4º). As dispensas específicas dos §§ 5º e 6º exigem confirmação da arte e da embalagem real.</p>{aggregateItems.map(item => <FrontLabel key={JSON.stringify(item)} data={item.data} placement={{ name: item.name, scope: "unidade" }} />)}{combined?.data && <FrontLabel key={JSON.stringify(combined.data)} data={combined.data} placement={{ name: "Combinação", scope: "externa" }} />}</div> : <FrontLabel data={parsed.success ? parsed.data : null} />}
            </fieldset>

            {/* --- PREVIEW & AÇÕES */}
            <div className="min-w-0 lg:col-span-5 space-y-6 lg:sticky lg:top-24 h-fit">

              {!aggregateMode && <><Tabs value={layout} className="w-full" onValueChange={(v) => { const next = v as LabelLayout; if (canUseLayout(next, compactationInsufficient)) setLayout(next); }}>
                <TabsList className="grid w-full grid-cols-2 h-auto gap-1">
                  {Object.entries(layouts).map(([value, label]) => <TabsTrigger key={value} disabled={busy || !canUseLayout(value as LabelLayout, compactationInsufficient)} value={value}>{label}</TabsTrigger>)}
                </TabsList>
              </Tabs>
              <label className="flex items-start gap-2 text-xs text-slate-700">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0" disabled={busy} checked={compactationInsufficient} onChange={event => { setCompactationInsufficient(event.target.checked); if (!event.target.checked && layout === "linear") setLayout("vertical"); }} />
                Confirme somente se os modelos em grade, mesmo com os recursos de compactação permitidos, não couberem em uma superfície contínua da embalagem. Isso habilita o modelo linear (RDC 429, arts. 16 e 17).
              </label>
              {!combinedMode && parsed.success && parsed.data.porcoesPorEmbalagem <= 2 && <p role="status" className="text-xs text-slate-700">Embalagem individual: a porção e os nutrientes da tabela representam todo o conteúdo.</p>}
              {!combinedMode && parsed.success && !prepared && <p role="alert" className="text-xs text-red-700">Não foi possível preparar a declaração. Confira as quantidades e a medida caseira.</p>}</>}

              <div className="bg-slate-100/80 rounded-xl p-4 border border-slate-200 shadow-inner min-h-[400px] overflow-auto">
                <div className="w-max min-w-full flex justify-center items-center min-h-[366px]">
                  {aggregateMode ? (aggregateReady ? <AggregateNutritionalTable products={aggregate} confirmed={aggregateMode} id="tabela-export" /> : <p role="status" className="max-w-[240px] p-6 text-center text-sm text-slate-600">Adicione pelo menos dois alimentos distintos para visualizar o modelo agregado.</p>) : data ? <NutritionalTable data={data} id="tabela-export" layout={singleSnapshot?.layout ?? layout} /> : <p role="status" className="max-w-[240px] p-6 text-center text-sm text-slate-600">{combinedMode ? "Adicione os alimentos e confira os dados para visualizar a tabela combinada." : "Preencha todos os dados válidos. Informe 0 quando o nutriente for ausente."}</p>}
                </div>
              </div>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-slate-800">Exportar Arquivo</CardTitle>
                  <CardDescription>Exporte a tabela em tamanho físico. A lupa frontal tem exportação separada. As dimensões são referências para revisão técnica e impressão a 100%.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <fieldset disabled={busy} className="space-y-3">
                    <label className="block space-y-1 text-sm font-medium">Resolução PNG/PDF (DPI)
                      <select className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" value={dpi} onChange={event => setDpi(Number(event.target.value) as PrintDpi)}>
                        {PRINT_DENSITIES.map(value => <option key={value} value={value}>{value} DPI</option>)}
                      </select>
                    </label>
                    <label className="flex items-start gap-2 text-sm">
                      <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={customPage} onChange={event => {
                        setCustomPage(event.target.checked);
                        if (event.target.checked && geometry && !widthText && !heightText) {
                          setWidthText(String(geometry.page.widthMm));
                          setHeightText(String(geometry.page.heightMm));
                        }
                      }} />
                      Definir tamanho da página em milímetros
                    </label>
                    {customPage && <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1 text-sm">Largura da página (mm)<Input inputMode="decimal" value={widthText} onChange={event => setWidthText(event.target.value)} /></label>
                      <label className="block space-y-1 text-sm">Altura da página (mm)<Input inputMode="decimal" value={heightText} onChange={event => setHeightText(event.target.value)} /></label>
                    </div>}
                    <p className="text-xs text-slate-600">A arte preserva as fontes e linhas do modelo. Uma página maior adiciona margens sem ampliar ou reduzir a tabela. SVG mantém texto e geometria vetoriais.</p>
                    {geometry && <p role="status" className="rounded-md bg-slate-50 p-3 text-xs text-slate-700">Arte: {formatMm(geometry.art.widthMm)} × {formatMm(geometry.art.heightMm)} mm. Página: {formatMm(geometry.page.widthMm)} × {formatMm(geometry.page.heightMm)} mm.</p>}
                    {printError && <p role="alert" className="text-xs text-red-700">{printError}</p>}
                    {rasterError && <p role="alert" className="text-xs text-amber-800">{rasterError}</p>}
                  </fieldset>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Button
                    type="button"
                    onClick={() => void handleExport("PNG")}
                    disabled={exportDisabled || !!rasterError}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium disabled:opacity-50"
                  >
                    {busy ? (
                      <><LoadingSpinner size="sm" className="mr-2" /> Exportando...</>
                    ) : (
                      <><Download className="mr-2 h-4 w-4" /> Baixar PNG</>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => void handleExport("PDF")}
                    disabled={exportDisabled || !!rasterError}
                    variant="outline"
                    className="w-full border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {busy ? (
                      <><LoadingSpinner size="sm" className="mr-2" /> Exportando...</>
                    ) : (
                      <><FileText className="mr-2 h-4 w-4" /> Baixar PDF</>
                    )}
                  </Button>
                  <Button type="button" onClick={() => void handleExport("SVG")} disabled={exportDisabled} variant="outline" className="col-span-2 w-full sm:col-span-1">
                    <FileText className="mr-2 h-4 w-4" /> Baixar SVG
                  </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 flex gap-3 items-start">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed">
                  <strong>Atenção:</strong> Ferramenta em desenvolvimento para alimentos em geral, baseada na RDC 429/2020 e na IN 75/2020. Verifique o enquadramento, as fontes disponíveis, a legibilidade e as dimensões reais após imprimir a 100%. Sempre valide com um nutricionista técnico responsável antes de imprimir seus rótulos finais.
                </p>
              </div>
            </div>
          </form>
        </Form>
      </main>

      <footer className="border-t border-slate-50 bg-slate-50 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-400 mb-2">
            Desenvolvido para pequenos produtores e indústrias.
          </p>
          <p className="text-sm font-medium text-slate-400">
            Made by <a href="https://www.instagram.com/weszzy/" target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-400">Daniel Dutra</a>
          </p>
        </div>
      </footer>
    </div>
  );
}

interface InputNumberProps {
  label: string;
  name: Exclude<keyof NutriFormInput, "medidaCaseira" | "porcaoUnidade">;
  control: Control<NutriFormInput, unknown, NutriFormData>;
  sub?: boolean;
  highlight?: boolean;
}

const InputNumber = ({ label, name, control, sub, highlight }: InputNumberProps) => (
  <FormField control={control} name={name} render={({ field }) => (
    <FormItem className="space-y-1.5">
      <FormLabel className={`text-xs uppercase tracking-wide ${sub ? 'text-slate-500 font-normal' : 'text-slate-700 font-bold'} ${highlight ? 'text-blue-600' : ''}`}>
        {label}
      </FormLabel>
      <FormControl>
        <Input
          {...field}
          value={field.value ?? ''}
          type="text"
          inputMode="decimal"
          placeholder="0"
          className={`
            h-9 transition-all
            ${sub ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-300'}
            focus:border-blue-500 focus:ring-1 focus:ring-blue-500
          `}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )} />
);
