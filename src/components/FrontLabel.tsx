"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { classifyFrontLabel, conditionalCategories, criticalLabels, criticalNutrients, emptyFrontContext, frontArtwork, isConditionalCategory, prohibitedCategories, type FrontContext, type FrontOrientation, type PreparedComposition } from "@/lib/front-label";
import type { NutriFormData } from "@/lib/schema";

const statusLabels = { obrigatoria: "Obrigatória", opcional: "Opcional", dispensada: "Dispensada por composição", vedada: "Vedada", naoAplicavel: "Não aplicável", indeterminada: "Avaliação pendente" };
const selectClass = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";
const format = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const emptyPreparedValues = { acucaresAdicionados: "", gordurasSaturadas: "", sodio: "" };
const parseDecimal = (value: string) => /^\d+(?:[.,]\d+)?$/.test(value.trim()) ? Number(value.replace(",", ".")) : null;

export function FrontLabel({ data }: { data: NutriFormData | null }) {
    const [context, setContext] = useState<FrontContext>(emptyFrontContext);
    const [areaText, setAreaText] = useState("");
    const [orientation, setOrientation] = useState<FrontOrientation>("vertical");
    const [exporting, setExporting] = useState(false);
    const [preparedUnit, setPreparedUnit] = useState<PreparedComposition["unit"]>("");
    const [preparedValues, setPreparedValues] = useState(emptyPreparedValues);
    const decision = classifyFrontLabel(data, { ...context, preparedComposition: {
        unit: preparedUnit,
        nutrients: { acucaresAdicionados: parseDecimal(preparedValues.acucaresAdicionados), gordurasSaturadas: parseDecimal(preparedValues.gordurasSaturadas), sodio: parseDecimal(preparedValues.sodio) },
    } });
    const art = frontArtwork(decision, orientation);
    const dimensions = art?.dimensions;
    const fitsArea = dimensions && decision.panelArea !== null && dimensions.actualArea <= decision.panelArea / 2;

    async function download() {
        if (!art || !dimensions || !fitsArea || exporting) return;
        setExporting(true);
        try {
            const response = await fetch(art.path);
            if (!response.ok) throw new Error("Modelo indisponível");
            const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
            if (svg.localName !== "svg") throw new Error("Modelo inválido");
            svg.setAttribute("width", `${dimensions.widthMm.toFixed(4)}mm`);
            svg.setAttribute("height", `${dimensions.heightMm.toFixed(4)}mm`);
            const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `rotulagem-frontal-${orientation}.svg`;
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast.success("Modelo frontal exportado para revisão.");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Falha ao exportar o modelo frontal");
        } finally {
            setExporting(false);
        }
    }

    return <Card className="border-slate-200 shadow-sm">
        <CardHeader>
            <CardTitle className="text-base font-semibold">Rotulagem nutricional frontal</CardTitle>
            <CardDescription>Descubra se o alimento precisa da lupa de alto conteúdo. A avaliação usa os valores informados, antes do arredondamento da tabela.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <label className="block space-y-1 text-sm font-medium">Categoria do alimento
                <select className={selectClass} value={context.category} onChange={event => {
                    setContext(previous => ({ ...previous, category: event.target.value as FrontContext["category"], altered: emptyFrontContext.altered }));
                    setPreparedUnit("");
                    setPreparedValues(emptyPreparedValues);
                }}>
                    <option value="">Selecione a categoria</option>
                    <option value="general">Alimento em geral (fora das categorias abaixo)</option>
                    <option value="bottledWater">Água envasada abrangida pela RDC 717/2022</option>
                    <optgroup label="Categorias com exceção condicionada">{Object.entries(conditionalCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</optgroup>
                    <optgroup label="Categorias com declaração vedada">{Object.entries(prohibitedCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</optgroup>
                </select>
            </label>
            {isConditionalCategory(context.category) && <fieldset className="space-y-2 rounded-lg border p-3">
                <legend className="text-sm font-medium px-1">Ingredientes adicionados</legend>
                <p className="text-xs text-slate-600">Indique se os ingredientes adicionados (opcionais, no caso de queijos e leites fermentados) alteram o nutriente original, agregando açúcar adicionado ou valor nutricional significativo de gordura saturada ou sódio conforme Anexo IV.</p>
                {criticalNutrients.map(key => <label className="block space-y-1 text-sm" key={key}>{criticalLabels[key]}
                    <select className={selectClass} value={context.altered[key] === null ? "" : String(context.altered[key])} onChange={event => setContext(previous => ({ ...previous, altered: { ...previous.altered, [key]: event.target.value === "" ? null : event.target.value === "true" } }))}>
                        <option value="">Não confirmado</option><option value="true">Sim</option><option value="false">Não</option>
                    </select>
                </label>)}
            </fieldset>}
            <label className="block space-y-1 text-sm font-medium">Forma de comercialização
                <select className={selectClass} value={context.packaging} onChange={event => setContext(previous => ({ ...previous, packaging: event.target.value as FrontContext["packaging"] }))}>
                    <option value="">Selecione</option><option value="retail">Embalado na ausência do consumidor</option><option value="request">Embalado no ponto de venda a pedido do consumidor</option><option value="ownStore">Preparado ou fracionado e vendido no próprio estabelecimento</option><option value="multiple">Embalagem múltipla</option><option value="unpackaged">Comercializado sem embalagem</option>
                </select>
            </label>
            <label className="block space-y-1 text-sm font-medium">Forma de consumo
                <select className={selectClass} value={context.preparation} onChange={event => setContext(previous => ({ ...previous, preparation: event.target.value as FrontContext["preparation"] }))}>
                    <option value="">Selecione</option><option value="asSold">Sem preparo com adição de ingredientes</option><option value="requiresPreparation">Requer preparo com adição de ingredientes</option>
                </select>
            </label>
            {context.preparation === "requiresPreparation" && <fieldset className="space-y-2 rounded-lg border p-3">
                <legend className="text-sm font-medium px-1">Composição do alimento preparado</legend>
                <p className="text-xs text-slate-600">Informe os nutrientes por 100 g ou 100 ml após o preparo conforme o fabricante, excluindo a contribuição dos ingredientes adicionados. Essa base serve à avaliação frontal (art. 19).</p>
                <label className="block space-y-1 text-sm">Base da composição preparada
                    <select className={selectClass} value={preparedUnit} onChange={event => {
                        setPreparedUnit(event.target.value as PreparedComposition["unit"]);
                        setPreparedValues(emptyPreparedValues);
                    }}>
                        <option value="">Selecione</option><option value="g">100 g (sólido ou semissólido)</option><option value="ml">100 ml (líquido)</option>
                    </select>
                </label>
                {criticalNutrients.map(key => <label key={key} className="block space-y-1 text-sm">{criticalLabels[key]} no preparado ({key === "sodio" ? "mg" : "g"})
                    <Input value={preparedValues[key]} inputMode="decimal" onChange={event => setPreparedValues(previous => ({ ...previous, [key]: event.target.value }))} />
                </label>)}
            </fieldset>}
            <label className="block space-y-1 text-sm font-medium">Área do painel principal (cm²)
                <Input value={areaText} inputMode="decimal" placeholder="Ex.: 100" onChange={event => {
                    const value = event.target.value;
                    setAreaText(value);
                    const area = parseDecimal(value);
                    setContext(previous => ({ ...previous, panelArea: area }));
                }} />
            </label>
            <p className="text-xs text-slate-600">Informe a área da face principal da embalagem, não a área total da superfície.</p>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2" aria-live="polite">
                <p className="font-semibold">{statusLabels[decision.status]}</p>
                <p className="text-sm text-slate-700">{decision.reason}</p>
                {decision.nutrients.length > 0 && <p className="text-sm">Alto em: {decision.nutrients.map(key => criticalLabels[key]).join(", ")}.</p>}
            </div>
            {art && <div className="space-y-3">
                <label className="block space-y-1 text-sm font-medium">Orientação da lupa
                    <select className={selectClass} value={orientation} onChange={event => setOrientation(event.target.value as FrontOrientation)}><option value="vertical">Vertical</option><option value="horizontal">Horizontal</option></select>
                </label>
                <div className="bg-slate-100 rounded-lg p-4 flex justify-center">
                    {/* Static regulatory artwork is local, vector and deliberately not optimized to a raster. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={art.path} alt={`Alto em ${decision.nutrients.map(key => criticalLabels[key]).join(", ")}`} className="max-w-full max-h-56 w-auto h-auto" />
                </div>
                {dimensions && <p className="text-xs text-slate-700">Dimensões calculadas para revisão: {format(dimensions.widthMm)} × {format(dimensions.heightMm)} mm; fonte equivalente a {format(dimensions.fontPt)} pt.{decision.targetArea !== null ? ` Ocupação de referência: ${format(decision.occupancyPercent!)}%; área do modelo após limites de fonte: ${format(dimensions.actualArea)} cm².` : " Painel inferior a 35 cm²: dimensão de referência, confirme a adequação."}</p>}
                <p className="text-xs text-slate-600">Posicione na metade superior do painel principal, em superfície contínua e com a mesma orientação das demais informações (RDC 429, art. 21). Valide as dimensões e a impressão em preto sobre branco.</p>
                {dimensions && !fitsArea && <p role="alert" className="text-xs text-amber-800">A dimensão de referência da lupa excede a metade superior do painel. Avalie o espaço e o modelo com o responsável técnico antes de exportar.</p>}
                <Button type="button" onClick={() => void download()} disabled={!fitsArea || exporting} variant="outline" className="w-full">{exporting ? "Exportando..." : "Baixar lupa SVG"}</Button>
            </div>}
            <a className="text-xs underline text-slate-600" href="https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/" target="_blank" rel="noreferrer">Fonte: RDC 429, arts. 18–22; IN 75, Anexos XV–XVIII (Anvisa)</a>
        </CardContent>
    </Card>;
}
