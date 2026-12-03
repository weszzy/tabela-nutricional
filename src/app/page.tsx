"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useForm, useWatch, Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, FileText, Info, ChefHat, Scale, AlertCircle } from "lucide-react";
import { toast } from "sonner";

import { useExport } from "@/hooks/useExport";

import { nutriSchema, NutriFormData, NutriFormInput } from "@/lib/schema";
import { canUseLayout, layouts, prepareLabelData, type LabelLayout } from "@/lib/label-layout";
import { NutritionalTable } from "@/components/NutritionalTable";
import { FrontLabel } from "@/components/FrontLabel";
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
  const { exportPNG, exportPDF, isExporting } = useExport();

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
  const [snapshot, setSnapshot] = useState<{ data: NutriFormData; layout: LabelLayout } | null>(null);
  const exportLock = useRef(false);
  const prepared = parsed.success ? prepareLabelData(parsed.data) : null;
  const data = snapshot?.data ?? (prepared && parsed.success ? parsed.data : null);
  const eligible = canUseLayout(layout, compactationInsufficient);
  const busy = snapshot !== null || isExporting;

  const handleExport = async (format: "PNG" | "PDF") => {
    if (exportLock.current) return;
    const result = nutriSchema.safeParse(form.getValues());
    if (!result.success) {
      await form.trigger();
      return;
    }
    const labelData = prepareLabelData(result.data);
    if (!labelData || !canUseLayout(layout, compactationInsufficient)) return;
    exportLock.current = true;
    try {
      flushSync(() => setSnapshot({ data: result.data, layout }));
      const filename = `tabela-${result.data.medidaCaseira}.${format.toLowerCase()}`;
      await (format === "PNG" ? exportPNG : exportPDF)("tabela-export", filename);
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
              <FrontLabel data={parsed.success ? parsed.data : null} />
            </fieldset>

            {/* --- PREVIEW & AÇÕES */}
            <div className="min-w-0 lg:col-span-5 space-y-6 lg:sticky lg:top-24 h-fit">

              <Tabs value={layout} className="w-full" onValueChange={(v) => { const next = v as LabelLayout; if (canUseLayout(next, compactationInsufficient)) setLayout(next); }}>
                <TabsList className="grid w-full grid-cols-2 h-auto gap-1">
                  {Object.entries(layouts).map(([value, label]) => <TabsTrigger key={value} disabled={busy || !canUseLayout(value as LabelLayout, compactationInsufficient)} value={value}>{label}</TabsTrigger>)}
                </TabsList>
              </Tabs>
              <label className="flex items-start gap-2 text-xs text-slate-700">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0" disabled={busy} checked={compactationInsufficient} onChange={event => { setCompactationInsufficient(event.target.checked); if (!event.target.checked && layout === "linear") setLayout("vertical"); }} />
                Confirme somente se os modelos em grade, mesmo com os recursos de compactação permitidos, não couberem em uma superfície contínua da embalagem. Isso habilita o modelo linear (RDC 429, arts. 16 e 17).
              </label>
              {parsed.success && parsed.data.porcoesPorEmbalagem <= 2 && <p role="status" className="text-xs text-slate-700">Embalagem individual: a porção e os nutrientes da tabela representam todo o conteúdo.</p>}
              {parsed.success && !prepared && <p role="alert" className="text-xs text-red-700">Não foi possível preparar a declaração. Confira as quantidades e a medida caseira.</p>}

              <div className="bg-slate-100/80 rounded-xl p-4 border border-slate-200 shadow-inner min-h-[400px] overflow-auto">
                <div className="w-max min-w-full flex justify-center items-center min-h-[366px]">
                  {data ? <NutritionalTable data={data} id="tabela-export" layout={snapshot?.layout ?? layout} /> : <p role="status" className="max-w-[240px] p-6 text-center text-sm text-slate-600">Preencha todos os dados válidos. Informe 0 quando o nutriente for ausente.</p>}
                </div>
              </div>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-slate-800">Exportar Arquivo</CardTitle>
                  <CardDescription>Exporta somente a tabela nutricional. A lupa frontal, quando aplicável, tem exportação separada. Confira dimensões e legibilidade antes de imprimir.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    onClick={() => void handleExport("PNG")}
                    disabled={busy || !prepared || !eligible}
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
                    disabled={busy || !prepared || !eligible}
                    variant="outline"
                    className="w-full border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {busy ? (
                      <><LoadingSpinner size="sm" className="mr-2" /> Exportando...</>
                    ) : (
                      <><FileText className="mr-2 h-4 w-4" /> Baixar PDF</>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 flex gap-3 items-start">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed">
                  <strong>Atenção:</strong> Ferramenta em desenvolvimento para alimentos em geral, baseada na RDC 429/2020 e na IN 75/2020. A elegibilidade dos modelos e as dimensões de impressão ainda precisam ser verificadas. Sempre valide com um nutricionista técnico responsável antes de imprimir seus rótulos finais.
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
