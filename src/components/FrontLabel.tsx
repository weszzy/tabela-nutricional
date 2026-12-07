"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { applyMultipleExemption, classifyFrontLabel, conditionalCategories, criticalLabels, criticalNutrients, emptyFrontContext, frontArtwork, frontPanelArrangement, isConditionalCategory, prohibitedCategories, type FrontArtworkSize, type FrontContext, type FrontDecision, type FrontOrientation, type PreparedComposition } from "@/lib/front-label";
import type { NutriFormData } from "@/lib/schema";
import type { AggregateProduct } from "@/lib/label-layout";

const statusLabels = { obrigatoria: "Obrigatória", opcional: "Opcional", dispensada: "Dispensada por composição", vedada: "Vedada", naoAplicavel: "Não aplicável", indeterminada: "Avaliação pendente" };
const selectClass = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";
const format = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const emptyPreparedValues = { acucaresAdicionados: "", gordurasSaturadas: "", sodio: "" };
const parseDecimal = (value: string) => /^\d+(?:[.,]\d+)?$/.test(value.trim()) ? Number(value.replace(",", ".")) : null;

function measureOuterIdentification(name: string, dimensions: FrontArtworkSize) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Não foi possível medir a identificação do alimento.");
    ctx.font = "bold 9pt Arial";
    const textWidth = ctx.measureText(name).width * 25.4 / 96;
    return { widthMm: Math.max(dimensions.widthMm, textWidth + 2), heightMm: dimensions.heightMm + 5, textWidth };
}

function identifyOuterArtwork(svg: Element, name: string, dimensions: FrontArtworkSize) {
    const { widthMm: width, heightMm: height, textWidth } = measureOuterIdentification(name, dimensions);
    const ns = "http://www.w3.org/2000/svg";
    const output = document.createElementNS(ns, "svg");
    output.setAttribute("width", `${width.toFixed(4)}mm`);
    output.setAttribute("height", `${height.toFixed(4)}mm`);
    output.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const background = document.createElementNS(ns, "rect");
    background.setAttribute("width", String(width));
    background.setAttribute("height", String(height));
    background.setAttribute("fill", "white");
    const text = document.createElementNS(ns, "text");
    text.setAttribute("x", "1");
    text.setAttribute("y", "3.5");
    text.setAttribute("font-family", "Arial, Helvetica, sans-serif");
    text.setAttribute("font-size", "3.175");
    text.setAttribute("font-weight", "bold");
    text.setAttribute("fill", "black");
    text.setAttribute("textLength", String(textWidth));
    text.setAttribute("lengthAdjust", "spacingAndGlyphs");
    text.textContent = name;
    svg.setAttribute("x", "0");
    svg.setAttribute("y", "5");
    svg.setAttribute("width", String(dimensions.widthMm));
    svg.setAttribute("height", String(dimensions.heightMm));
    output.append(background, text, svg);
    return output;
}

function FrontResult({ decision, name, scope, identify = true, selectedOrientation, onOrientationChange }: { decision: FrontDecision; name?: string; scope?: "externa" | "unidade"; identify?: boolean; selectedOrientation?: FrontOrientation; onOrientationChange?: (orientation: FrontOrientation) => void }) {
    const [localOrientation, setLocalOrientation] = useState<FrontOrientation>("vertical");
    const orientation = selectedOrientation ?? localOrientation;
    const setOrientation = onOrientationChange ?? setLocalOrientation;
    const [exporting, setExporting] = useState(false);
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
            if (svg.localName !== "svg" || svg.namespaceURI !== "http://www.w3.org/2000/svg") throw new Error("Modelo inválido");
            svg.setAttribute("width", `${dimensions.widthMm.toFixed(4)}mm`);
            svg.setAttribute("height", `${dimensions.heightMm.toFixed(4)}mm`);
            const output = name && scope === "externa" && identify ? identifyOuterArtwork(svg, name, dimensions) : svg;
            if (output !== svg && Number.parseFloat(output.getAttribute("width")!) * Number.parseFloat(output.getAttribute("height")!) / 100 > decision.panelArea! / 2) {
                throw new Error("A lupa identificada excede a metade superior do painel externo.");
            }
            const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(output)], { type: "image/svg+xml" }));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = name ? `rotulagem-frontal-${scope}-${name.replace(/[^\p{L}\p{N}-]+/gu, "-")}-${orientation}.svg` : `rotulagem-frontal-${orientation}.svg`;
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast.success("Modelo frontal exportado para revisão.");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Falha ao exportar o modelo frontal");
        } finally {
            setExporting(false);
        }
    }

    return <section aria-label={scope === "externa" ? "Lupa na embalagem externa" : scope === "unidade" ? "Lupa na unidade" : "Resultado da rotulagem frontal"} className="space-y-3">
        {scope && <h4 className="font-semibold text-sm">{scope === "externa" ? "Embalagem externa" : "Embalagem da unidade"}</h4>}
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2" aria-live="polite">
                <p className="font-semibold">{statusLabels[decision.status]}</p>
                <p className="text-sm text-slate-700">{decision.reason}</p>
                {decision.nutrients.length > 0 && <p className="text-sm">Alto em: {decision.nutrients.map(key => criticalLabels[key]).join(", ")}.</p>}
            </div>
            {art && <div className="space-y-3">
                <label className="block space-y-1 text-sm font-medium">Orientação da lupa
                    <select className={selectClass} value={orientation} onChange={event => setOrientation(event.target.value as FrontOrientation)}><option value="vertical">Vertical</option><option value="horizontal">Horizontal</option></select>
                </label>
                <div className="bg-slate-100 rounded-lg p-4 flex flex-col items-center gap-1">
                    {name && scope === "externa" && identify && <p className="text-sm font-semibold break-all text-center">{name}</p>}
                    {/* Static regulatory artwork is local, vector and deliberately not optimized to a raster. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={art.path} alt={`Alto em ${decision.nutrients.map(key => criticalLabels[key]).join(", ")}`} className="max-w-full max-h-56 w-auto h-auto" />
                </div>
                {name && scope === "externa" && identify && <p className="text-xs text-slate-600">O arquivo inclui a identificação acima da lupa, fora do modelo oficial. Confira o espaço adicional no painel.</p>}
                {dimensions && <p className="text-xs text-slate-700">Dimensões calculadas para revisão: {format(dimensions.widthMm)} × {format(dimensions.heightMm)} mm; fonte equivalente a {format(dimensions.fontPt)} pt.{decision.targetArea !== null ? ` Ocupação de referência: ${format(decision.occupancyPercent!)}%; área do modelo após limites de fonte: ${format(dimensions.actualArea)} cm².` : " Painel inferior a 35 cm²: dimensão de referência, confirme a adequação."}</p>}
                <p className="text-xs text-slate-600">Posicione na metade superior do painel principal, em superfície contínua e com a mesma orientação das demais informações (RDC 429, art. 21). Valide as dimensões e a impressão em preto sobre branco.</p>
                {dimensions && !fitsArea && <p role="alert" className="text-xs text-amber-800">A dimensão de referência da lupa excede a metade superior do painel. Avalie o espaço e o modelo com o responsável técnico antes de exportar.</p>}
                <Button type="button" onClick={() => void download()} disabled={!fitsArea || exporting} variant="outline" className="w-full">{exporting ? "Exportando..." : "Baixar lupa SVG"}</Button>
            </div>}
    </section>;
}

type MultiplePlacement = {
    name: string;
    identical?: boolean;
    outerArea: number | null;
    outerPackaging: FrontContext["packaging"];
    outerReadable: boolean;
    exemptionVersion: number;
    onReport: (name: string, report: string) => void;
};

type MultipleReport = {
    unit: FrontDecision;
    outer: FrontDecision;
    orientation: FrontOrientation;
    size: FrontArtworkSize | null;
};

function hasSizedArtwork(decision: FrontDecision | null): boolean {
    if (!decision || decision.panelArea === null) return false;
    const halfArea = decision.panelArea / 2;
    return (["vertical", "horizontal"] as const).some(orientation => {
        const dimensions = frontArtwork(decision, orientation)?.dimensions;
        return dimensions !== undefined && dimensions !== null && dimensions.actualArea <= halfArea;
    });
}

type StandaloneReport = { decision: FrontDecision; orientation: FrontOrientation };
type StandalonePlacement = {
    name: string;
    scope: "externa" | "unidade";
    id: string;
    onReport: (id: string, report: string) => void;
    exempt: boolean;
    canConfirmUnit?: boolean;
    onConfirmUnit?: (confirmed: boolean) => void;
};

export function FrontLabel({ data, multiple, placement }: { data: NutriFormData | null; multiple?: MultiplePlacement; placement?: StandalonePlacement }) {
    const [context, setContext] = useState<FrontContext>(emptyFrontContext);
    const [areaText, setAreaText] = useState("");
    const [preparedUnit, setPreparedUnit] = useState<PreparedComposition["unit"]>("");
    const [preparedValues, setPreparedValues] = useState(emptyPreparedValues);
    const [unitExemptionVersion, setUnitExemptionVersion] = useState<number | null>(null);
    const [outerOrientation, setOuterOrientation] = useState<FrontOrientation>("vertical");
    const [unitOrientation, setUnitOrientation] = useState<FrontOrientation>("vertical");
    const completeContext = { ...context, preparedComposition: {
        unit: preparedUnit,
        nutrients: { acucaresAdicionados: parseDecimal(preparedValues.acucaresAdicionados), gordurasSaturadas: parseDecimal(preparedValues.gordurasSaturadas), sodio: parseDecimal(preparedValues.sodio) },
    } };
    const decision = classifyFrontLabel(data, completeContext);
    const rawOuterDecision = multiple ? classifyFrontLabel(data, {
        ...completeContext, packaging: multiple.outerPackaging, panelArea: multiple.outerArea,
    }) : null;
    const outerDecision = rawOuterDecision && multiple ? applyMultipleExemption(rawOuterDecision, "outer", multiple.outerReadable && hasSizedArtwork(decision)) : null;
    const canConfirmUnitExemption = !!multiple && !multiple.outerReadable && decision.status === "obrigatoria" && hasSizedArtwork(rawOuterDecision);
    const unitExempt = canConfirmUnitExemption && unitExemptionVersion === multiple?.exemptionVersion;
    const unitDecision = applyMultipleExemption(decision, placement?.scope === "externa" ? "outer" : "unit", unitExempt || !!placement?.exempt);
    const name = multiple?.name ?? placement?.name;
    const scope = multiple ? "unidade" : placement?.scope;
    const reportName = multiple?.name;
    const reportToParent = multiple?.onReport;
    const reportIdentity = multiple?.identical;
    const standaloneId = placement?.id;
    const standaloneReport = placement?.onReport;
    const standaloneKey = placement ? JSON.stringify({ decision, orientation: unitOrientation }) : null;
    useEffect(() => {
        if (standaloneId && standaloneReport && standaloneKey) standaloneReport(standaloneId, standaloneKey);
    }, [standaloneId, standaloneReport, standaloneKey]);
    const decisionKey = rawOuterDecision ? JSON.stringify({ unit: decision, outer: rawOuterDecision, orientation: outerOrientation }) : null;
    useEffect(() => {
        if (!reportName || !reportToParent || !decisionKey) return;
        const report: Omit<MultipleReport, "size"> = JSON.parse(decisionKey);
        const dimensions = frontArtwork(report.outer, report.orientation)?.dimensions;
        let size: FrontArtworkSize | null = null;
        if (dimensions) {
            try {
                size = reportIdentity ? dimensions : measureOuterIdentification(reportName, dimensions);
            } catch {
                // A missing measurement must never be treated as a successful fit.
            }
        }
        reportToParent(reportName, JSON.stringify({ ...report, size }));
    }, [decisionKey, reportIdentity, reportName, reportToParent]);

    return <Card className="border-slate-200 shadow-sm" role={name ? "region" : undefined} aria-label={name ? `Avaliação frontal de ${name}` : undefined}>
        <CardHeader>
            <CardTitle className="text-base font-semibold">{name ?? "Rotulagem nutricional frontal"}</CardTitle>
            <CardDescription>Descubra se o alimento precisa da lupa de alto conteúdo. A avaliação usa os valores informados, antes do arredondamento da tabela.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4" onChangeCapture={event => {
            const target = event.target;
            if (target instanceof HTMLSelectElement || (target instanceof HTMLInputElement && target.type !== "checkbox")) setUnitExemptionVersion(null);
        }}>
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
            <label className="block space-y-1 text-sm font-medium">{scope === "unidade" ? "Forma de comercialização da unidade" : scope === "externa" ? "Forma de comercialização da embalagem externa" : "Forma de comercialização"}
                <select className={selectClass} value={context.packaging} onChange={event => setContext(previous => ({ ...previous, packaging: event.target.value as FrontContext["packaging"] }))}>
                    <option value="">Selecione</option><option value="retail">Embalado na ausência do consumidor</option><option value="request">Embalado no ponto de venda a pedido do consumidor</option><option value="ownStore">Preparado ou fracionado e vendido no próprio estabelecimento</option>{!scope && <><option value="multiple">Embalagem múltipla</option><option value="unpackaged">Comercializado sem embalagem</option></>}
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
            <label className="block space-y-1 text-sm font-medium">{scope === "unidade" ? "Área do painel principal da unidade (cm²)" : scope === "externa" ? "Área do painel principal externo (cm²)" : "Área do painel principal (cm²)"}
                <Input value={areaText} inputMode="decimal" placeholder="Ex.: 100" onChange={event => {
                    const value = event.target.value;
                    setAreaText(value);
                    const area = parseDecimal(value);
                    setContext(previous => ({ ...previous, panelArea: area }));
                }} />
            </label>
            <p className="text-xs text-slate-600">Informe a área da face principal da embalagem, não a área total da superfície.</p>
            {multiple && <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={unitExempt} disabled={!canConfirmUnitExemption} onChange={event => setUnitExemptionVersion(event.target.checked ? multiple.exemptionVersion : null)} />
                Confirmo que esta unidade não pode ser ofertada separadamente e que sua lupa consta na embalagem externa (art. 20, § 6º).
            </label>}
            {placement?.scope === "unidade" && <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={placement.exempt} disabled={!placement.canConfirmUnit} onChange={event => placement.onConfirmUnit?.(event.target.checked)} />
                Confirmo que esta unidade não pode ser ofertada separadamente e que sua lupa consta na embalagem externa (art. 20, § 6º).
            </label>}
            <FrontResult decision={unitDecision} name={name} scope={scope} identify={false} selectedOrientation={unitOrientation} onOrientationChange={setUnitOrientation} />
            {outerDecision && <FrontResult decision={outerDecision} name={multiple?.name} scope="externa" identify={!multiple?.identical} selectedOrientation={outerOrientation} onOrientationChange={setOuterOrientation} />}
            <a className="text-xs underline text-slate-600" href="https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/" target="_blank" rel="noreferrer">Fonte: RDC 429, arts. 18–22; IN 75, Anexos XV–XVIII (Anvisa)</a>
        </CardContent>
    </Card>;
}

function selectedArtworkFits(report: StandaloneReport): boolean {
    const dimensions = frontArtwork(report.decision, report.orientation)?.dimensions;
    return !!dimensions && report.decision.panelArea !== null && dimensions.actualArea <= report.decision.panelArea / 2;
}

export function CombinedFrontLabel({ products, combined }: { products: readonly AggregateProduct[]; combined: NutriFormData | null }) {
    const [reports, setReports] = useState<Record<string, string>>({});
    const [outerConfirmation, setOuterConfirmation] = useState(false);
    const [unitConfirmations, setUnitConfirmations] = useState<Record<string, boolean>>({});
    const onReport = useCallback((id: string, report: string) => {
        setReports(previous => previous[id] === report ? previous : { ...previous, [id]: report });
        setOuterConfirmation(false);
        setUnitConfirmations({});
    }, []);
    const getReport = (id: string): StandaloneReport | null => Object.hasOwn(reports, id) ? JSON.parse(reports[id]) : null;
    const units = products.map((_, index) => getReport(`unit-${index}`));
    const outer = getReport("outer");
    const complete = !!combined && !!outer && outer.decision.status !== "indeterminada" && units.every(report => report && report.decision.status !== "indeterminada");
    const canConfirmOuter = complete && outer.decision.status === "obrigatoria" &&
        units.every(report => !report!.decision.nutrients.length || selectedArtworkFits(report!)) &&
        outer.decision.nutrients.every(nutrient => units.some(report => report!.decision.nutrients.includes(nutrient)));
    const outerExempt = canConfirmOuter && outerConfirmation;
    const canConfirmUnit = (report: StandaloneReport | null) => complete && !outerExempt && !!report &&
        report.decision.status === "obrigatoria" && selectedArtworkFits(outer) &&
        report.decision.nutrients.length === outer.decision.nutrients.length &&
        report.decision.nutrients.every(nutrient => outer.decision.nutrients.includes(nutrient));

    return <div className="space-y-4">
        <p className="text-xs text-slate-600">Avalie cada unidade e a combinação na embalagem externa (RDC 429, art. 20, § 4º).</p>
        {combined && <div className="space-y-2 rounded-lg border p-3">
            <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={outerExempt} disabled={!canConfirmOuter} onChange={event => { setOuterConfirmation(event.target.checked); setUnitConfirmations({}); }} />
                Confirmo que todas as lupas aplicáveis nas unidades podem ser lidas sem abrir a embalagem externa (art. 20, § 5º).
            </label>
            <p className="text-xs text-slate-600">A dispensa externa exige avaliação de todas as unidades, arte dimensionável e cobertura dos nutrientes críticos da combinação pelas lupas visíveis. A dispensa individual exige que a lupa externa represente a mesma combinação de nutrientes da unidade. Divergências exigem avaliação técnica específica antes da dispensa.</p>
        </div>}
        {products.map((item, index) => {
            const id = `unit-${index}`;
            const eligible = canConfirmUnit(units[index]);
            return <FrontLabel key={id} data={item.data} placement={{ name: item.name, scope: "unidade", id, onReport, canConfirmUnit: eligible, exempt: eligible && !!unitConfirmations[id], onConfirmUnit: confirmed => setUnitConfirmations(previous => ({ ...previous, [id]: confirmed })) }} />;
        })}
        {combined && <FrontLabel data={combined} placement={{ name: "Combinação", scope: "externa", id: "outer", onReport, exempt: outerExempt }} />}
    </div>;
}

export function MultipleFrontLabel({ products, identical = false }: { products: readonly AggregateProduct[]; identical?: boolean }) {
    const [areaText, setAreaText] = useState("");
    const [packaging, setPackaging] = useState<FrontContext["packaging"]>("");
    const [readabilityConfirmation, setReadabilityConfirmation] = useState<string | null>(null);
    const [exemptionVersion, setExemptionVersion] = useState(0);
    const [reports, setReports] = useState<Record<string, string>>({});
    const [availableWidth, setAvailableWidth] = useState("");
    const [availableHeight, setAvailableHeight] = useState("");
    const [groupEquivalent, setGroupEquivalent] = useState(false);
    const [groupOrientations, setGroupOrientations] = useState<Record<string, FrontOrientation>>({});
    const onReport = useCallback((name: string, report: string) => {
        setReports(previous => previous[name] === report ? previous : { ...previous, [name]: report });
        setReadabilityConfirmation(null);
    }, []);
    const outerArea = parseDecimal(areaText);
    const currentReports = products.map(product => Object.hasOwn(reports, product.name) ? JSON.parse(reports[product.name]) as MultipleReport : null);
    const complete = !!outerArea && !!packaging && currentReports.every(report => report !== null &&
        report.outer.panelArea === outerArea && report.outer.status !== "indeterminada" && report.unit.status !== "indeterminada");
    const canConfirmReadable = complete && currentReports.some(report => report!.outer.nutrients.length > 0) &&
        currentReports.every(report => report!.outer.nutrients.length === 0 ||
            (hasSizedArtwork(report!.unit) && report!.outer.nutrients.every(nutrient => report!.unit.nutrients.includes(nutrient))));
    const confirmationKey = canConfirmReadable ? JSON.stringify(currentReports.map(report => [report!.unit, report!.outer])) : null;
    const outerReadable = confirmationKey !== null && readabilityConfirmation === confirmationKey;
    const applicable = currentReports.filter(report => report !== null && report.outer.nutrients.length > 0);
    const groups = new Map<string, { names: string[]; report: MultipleReport }>();
    if (complete && !identical) products.forEach((product, index) => {
        const report = currentReports[index]!;
        if (!report.outer.nutrients.length) return;
        const key = JSON.stringify([report.outer.status, report.outer.nutrients]);
        const existing = groups.get(key);
        if (existing) existing.names.push(product.name);
        else groups.set(key, { names: [product.name], report });
    });
    const equivalentGroups = [...groups.entries()].filter(([, group]) => group.names.length > 1);
    const grouping = groupEquivalent && equivalentGroups.length > 0;
    const selectedSizes = grouping ? [...groups.entries()].map(([key, group]) => {
        if (group.names.length === 1) return group.report.size;
        const dimensions = frontArtwork(group.report.outer, groupOrientations[key] ?? "vertical")?.dimensions;
        if (!dimensions) return null;
        try { return measureOuterIdentification(group.names.join(" / "), dimensions); }
        catch { return null; }
    }) : applicable.map(report => report!.size);
    const sizes = selectedSizes.filter((size): size is FrontArtworkSize => size !== null);
    const arrangement = complete && sizes.length === selectedSizes.length && outerArea !== null
        ? frontPanelArrangement(sizes, parseDecimal(availableWidth) ?? 0, parseDecimal(availableHeight) ?? 0, outerArea)
        : null;
    if (products.length < (identical ? 1 : 2)) return null;
    return <Card className="border-slate-200 shadow-sm">
        <CardHeader>
            <CardTitle className="text-base font-semibold">Rotulagem frontal da embalagem múltipla</CardTitle>
            <CardDescription>{identical ? "Unidades de mesma natureza e valor nutricional. Avalie a unidade e gere uma única lupa para a embalagem externa (RDC 429, art. 20, § 1º)." : "Alimentos distintos de consumo independente. Avalie cada unidade e a embalagem externa (RDC 429, art. 20)."}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <label className="block space-y-1 text-sm font-medium">Forma de comercialização da embalagem externa
                <select className={selectClass} value={packaging} onChange={event => { setPackaging(event.target.value as FrontContext["packaging"]); setReadabilityConfirmation(null); setExemptionVersion(previous => previous + 1); }}>
                    <option value="">Selecione</option><option value="retail">Embalada na ausência do consumidor</option><option value="request">Embalada no ponto de venda a pedido do consumidor</option><option value="ownStore">Preparada ou fracionada e vendida no próprio estabelecimento</option>
                </select>
            </label>
            <label className="block space-y-1 text-sm font-medium">Área do painel principal externo (cm²)
                <Input value={areaText} inputMode="decimal" placeholder="Ex.: 100" onChange={event => { setAreaText(event.target.value); setReadabilityConfirmation(null); setExemptionVersion(previous => previous + 1); }} />
            </label>
            <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={outerReadable} disabled={!canConfirmReadable} onChange={event => { setReadabilityConfirmation(event.target.checked ? confirmationKey : null); setExemptionVersion(previous => previous + 1); }} />
                Confirmo que todas as lupas aplicáveis nos rótulos das unidades podem ser lidas sem abrir a embalagem externa (art. 20, § 5º).
            </label>
            {!canConfirmReadable && <p className="text-xs text-slate-600">Conclua a avaliação de todas as unidades e confira se as lupas aplicáveis podem ser declaradas nas unidades antes de confirmar a dispensa externa.</p>}
            <p className="text-xs text-slate-600">{identical ? "A lupa externa representa todas as unidades idênticas. Confira a aplicação na embalagem real." : "As lupas externas são identificadas por alimento e exportadas separadamente para revisão."}</p>
            {products.map(product => <FrontLabel key={product.name} data={product.data} multiple={{ name: product.name, identical, outerArea, outerPackaging: packaging, outerReadable, exemptionVersion, onReport }} />)}
            {!identical && <fieldset className="space-y-3 rounded-lg border p-3">
                <legend className="px-1 text-sm font-medium">Encaixe simultâneo no painel externo</legend>
                {equivalentGroups.length > 0 && <label className="flex items-start gap-2 text-sm">
                    <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={grouping} onChange={event => setGroupEquivalent(event.target.checked)} />
                    Agrupar lupas externas equivalentes (art. 20, § 3º).
                </label>}
                {grouping && <div className="space-y-4 rounded-lg border p-3">
                    <p className="text-sm">Alternativa agrupada: use uma lupa para cada grupo abaixo, identificando todos os alimentos correspondentes. Use as lupas individuais acima apenas para alimentos fora dos grupos.</p>
                    {equivalentGroups.map(([key, group]) => <div key={key} className="space-y-2">
                        <FrontResult decision={applyMultipleExemption(group.report.outer, "outer", outerReadable)} name={group.names.join(" / ")} scope="externa" selectedOrientation={groupOrientations[key] ?? "vertical"} onOrientationChange={orientation => setGroupOrientations(previous => ({ ...previous, [key]: orientation }))} />
                    </div>)}
                </div>}
                <p className="text-xs text-slate-600">Meça um retângulo livre e contínuo na metade superior do painel. O cálculo inclui as identificações e todas as lupas aplicáveis, mesmo as opcionais, nas orientações escolhidas.</p>
                <label className="block space-y-1 text-sm">Largura livre (mm)<Input inputMode="decimal" value={availableWidth} onChange={event => setAvailableWidth(event.target.value)} /></label>
                <label className="block space-y-1 text-sm">Altura livre (mm)<Input inputMode="decimal" value={availableHeight} onChange={event => setAvailableHeight(event.target.value)} /></label>
                <div aria-live="polite" className="space-y-1 text-xs text-slate-700">
                    {!complete ? <p>Conclua a avaliação frontal de todos os alimentos.</p> : applicable.length === 0 ? <p>Nenhuma lupa aplicável na embalagem externa.</p> : !arrangement ? <p>Informe dimensões positivas que correspondam a uma área de até metade do painel principal, e confira as artes individuais.</p> : <>
                        <p>Lado a lado: {format(arrangement.row.widthMm)} × {format(arrangement.row.heightMm)} mm.</p>
                        <p>Empilhadas: {format(arrangement.column.widthMm)} × {format(arrangement.column.heightMm)} mm.</p>
                        <p>{arrangement.fitsRow || arrangement.fitsColumn ? "Encaixe geométrico possível" : "As lupas não cabem lado a lado nem empilhadas"}{arrangement.fitsRow && arrangement.fitsColumn ? " nas duas disposições." : arrangement.fitsRow ? " lado a lado." : arrangement.fitsColumn ? " empilhadas." : " no espaço informado."}</p>
                        <p>Confirme a superfície, a orientação do texto e a impressão na embalagem real.</p>
                    </>}
                </div>
            </fieldset>}
        </CardContent>
    </Card>;
}
