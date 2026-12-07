import { Fragment, memo, useMemo } from "react";
import type { NutriFormData } from "@/lib/schema";
import { calcularDeclaracoes } from "@/lib/calculations";
import { canUseAggregate, formatPortionCount, formatPortionQuantity, prepareLabelData, type AggregateProduct, type LabelLayout } from "@/lib/label-layout";

const nutrients = [
    { key: "valorEnergetico", label: "Valor energético", unit: "kcal", indent: 0 },
    { key: "carboidratos", label: "Carboidratos", unit: "g", indent: 0 },
    { key: "acucaresTotais", label: "Açúcares totais", unit: "g", indent: 1 },
    { key: "acucaresAdicionados", label: "Açúcares adicionados", unit: "g", indent: 2 },
    { key: "proteinas", label: "Proteínas", unit: "g", indent: 0 },
    { key: "gordurasTotais", label: "Gorduras totais", unit: "g", indent: 0 },
    { key: "gordurasSaturadas", label: "Gorduras saturadas", unit: "g", indent: 1 },
    { key: "gordurasTrans", label: "Gorduras trans", unit: "g", indent: 1 },
    { key: "fibrasAlimentares", label: "Fibras alimentares", unit: "g", indent: 0 },
    { key: "sodio", label: "Sódio", unit: "mg", indent: 0 },
] as const;

type Nutrient = typeof nutrients[number];
type Declarations = ReturnType<typeof calcularDeclaracoes>;

const footnote = "*Percentual de valores diários fornecidos pela porção.";
const cellBase = "border-black px-1.5 text-center whitespace-nowrap";
const cell = `border-l ${cellBase}`;

export const AggregateNutritionalTable = memo(function AggregateNutritionalTable({ products, id, confirmed }: { products: readonly AggregateProduct[]; id?: string; confirmed: boolean }) {
    const prepared = useMemo(() => products.map(({ name, data }) => ({
        name, data: prepareLabelData(data), declarations: calcularDeclaracoes(data, data.porcoesPorEmbalagem <= 2 ? data.porcoesPorEmbalagem : 1),
    })), [products]);
    if (!canUseAggregate(products, confirmed) || prepared.some(product => !product.data)) return null;
    const line = "border-b border-black";
    return (
        <div id={id} data-layout="aggregate" className="bg-white text-black border border-black p-[1mm] leading-[1.25] w-max" style={{ fontFamily: "Arial, Helvetica, sans-serif", fontSize: "8pt" }}>
            <table className="border-collapse text-[8pt] leading-[1.25]">
                <thead>
                    <tr>
                        <th rowSpan={2} className="min-w-[34mm] pr-1 align-top text-left">
                            <h2 className="border-b-[3px] border-black pb-0.5 text-center text-[10pt] font-bold">INFORMAÇÃO<br />NUTRICIONAL</h2>
                        </th>
                        {prepared.map(({ name, data }, index) => <Fragment key={name}>
                            {index > 0 && <td rowSpan={2} className="w-[1.5mm] min-w-[1.5mm]" />}
                            <th scope="colgroup" colSpan={3} className="text-left align-top font-normal border-b border-black pb-0.5">
                                <div className="max-w-[50mm] break-words font-bold">{name}</div>
                                {formatPortionCount(data!.porcoesPorEmbalagem) !== null && <div>Porções por emb.: {formatPortionCount(data!.porcoesPorEmbalagem)}</div>}
                                <div className="max-w-[50mm] break-words">Porção: {formatPortionQuantity(data!.porcaoQtd)} {data!.porcaoUnidade} ({data!.medidaCaseira})</div>
                            </th>
                        </Fragment>)}
                    </tr>
                    <tr>
                        {prepared.map(({ name, data }, index) => <Fragment key={name}>
                            <th scope="col" className={`${index > 0 ? cellBase : cell} ${line}`}>100 {data!.porcaoUnidade}</th>
                            <th scope="col" className={`${cell} ${line}`}>{formatPortionQuantity(data!.porcaoQtd)} {data!.porcaoUnidade}</th>
                            <th scope="col" className={`${cell} ${line}`}>%VD*</th>
                        </Fragment>)}
                    </tr>
                </thead>
                <tbody>
                    {nutrients.map(({ key, label, unit, indent }, rowIndex) => {
                        const rowLine = rowIndex === nutrients.length - 1 ? "border-b-2 border-black" : line;
                        return <tr key={key}>
                            <th scope="row" className={`${rowLine} pr-1 py-[1px] text-left font-normal whitespace-nowrap ${rowIndex === 0 ? "border-t border-black" : ""}`} style={{ paddingLeft: `${indent * 0.55}em` }}>{label} ({unit})</th>
                            {prepared.map(({ name, declarations }, index) => <Fragment key={name}>
                                {index > 0 && <td className="w-[1.5mm] min-w-[1.5mm]" />}
                                <td className={`${index > 0 ? cellBase : cell} ${rowLine}`}>{declarations[key].por100}</td>
                                <td className={`${cell} ${rowLine}`}>{declarations[key].porcao}</td>
                                <td className={`${cell} ${rowLine}`}>{declarations[key].vd}</td>
                            </Fragment>)}
                        </tr>;
                    })}
                </tbody>
            </table>
            <p className="pt-1 text-[6pt] leading-[1.2]">{footnote}</p>
        </div>
    );
});

function Grid({ rows, declarations, portion, unit }: { rows: readonly Nutrient[]; declarations: Declarations; portion: string; unit: string }) {
    return (
        <table className="w-full border-collapse text-[8pt] leading-[1.25]">
            <thead>
                <tr className="border-b border-black">
                    <td className="min-w-[34mm]" />
                    <th scope="col" className={cell}>100 {unit}</th>
                    <th scope="col" className={cell}>{portion}</th>
                    <th scope="col" className={cell}>%VD*</th>
                </tr>
            </thead>
            <tbody>
                {rows.map(({ key, label, unit, indent }) => {
                    const value = declarations[key];
                    return (
                        <tr key={key} className="border-b border-black last:border-b-2">
                            <th scope="row" className="pr-1 py-[1px] text-left font-normal whitespace-nowrap" style={{ paddingLeft: `${indent * 0.55}em` }}>{label} ({unit})</th>
                            <td className={cell}>{value.por100}</td>
                            <td className={cell}>{value.porcao}</td>
                            <td className={cell}>{value.vd}</td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

export const NutritionalTable = memo(function NutritionalTable({ data: reference, id, layout = "vertical" }: { data: NutriFormData; id?: string; layout?: LabelLayout }) {
    const data = useMemo(() => prepareLabelData(reference), [reference]);
    const declarations = useMemo(() => calcularDeclaracoes(reference, reference.porcoesPorEmbalagem <= 2 ? reference.porcoesPorEmbalagem : 1), [reference]);
    if (!data) return null;
    const count = formatPortionCount(data.porcoesPorEmbalagem);
    const portion = `${formatPortionQuantity(data.porcaoQtd)} ${data.porcaoUnidade}`;
    const horizontal = layout === "horizontal" || layout === "horizontalBroken";
    const broken = layout === "verticalBroken" || layout === "horizontalBroken";
    const linear = layout === "linear";
    const inlineSubtitle = layout === "verticalBroken" || linear;
    const subtitle = (
        <div className={inlineSubtitle ? "py-1" : "py-1 space-y-0.5"}>
            {count !== null && <span className={inlineSubtitle ? "" : "block"}>{horizontal ? "Porções por emb." : "Porções por embalagem"}: {count}{inlineSubtitle && " • "}</span>}
            <span className={inlineSubtitle ? "" : "block"}>Porção: {portion} ({data.medidaCaseira})</span>
        </div>
    );
    const item = ({ key, label, unit }: Nutrient) => {
        const value = declarations[key];
        return <>{label} {value.por100} {unit} (<strong>{value.porcao} {unit}</strong>{value.vd !== "" && `, ${value.vd}%`})</>;
    };
    const note = <p className="pt-1 text-[6pt] leading-[1.2]">{footnote}</p>;
    return (
        <div id={id} data-layout={layout} className="bg-white text-black border border-black p-[1mm] leading-[1.25] w-max" style={{ fontFamily: "Arial, Helvetica, sans-serif", fontSize: linear ? "6pt" : "8pt" }}>
            {linear ? (
                <div className="w-[75mm]">
                    <h2 className="text-[8pt] font-bold border-b border-black pb-0.5">INFORMAÇÃO NUTRICIONAL</h2>
                    {subtitle}
                    <p className="border-t-[3px] border-b border-black py-1">
                        Por 100 {data.porcaoUnidade} (<strong>{portion}</strong>, %VD*): {item(nutrients[0])} • {item(nutrients[1])}, dos quais {item(nutrients[2])}, {item(nutrients[3])} • {item(nutrients[4])} • {item(nutrients[5])}, das quais {item(nutrients[6])}, {item(nutrients[7])} • {item(nutrients[8])} • {item(nutrients[9])}.
                    </p>
                    {note}
                </div>
            ) : (
                <div className={horizontal ? "flex items-start gap-[2mm]" : ""}>
                    <div className={horizontal ? "w-[28mm] shrink-0" : "border-b-[3px] border-black mb-1"}>
                        <h2 className={`text-[10pt] font-bold border-black pb-0.5 ${horizontal ? "border-b-[3px] text-left" : "border-b text-center"}`}>INFORMAÇÃO NUTRICIONAL</h2>
                        {subtitle}
                    </div>
                    <div>
                        <div className={broken ? "grid grid-cols-2 gap-[1.5mm]" : ""}>
                            <Grid rows={broken ? nutrients.slice(0, 5) : nutrients} declarations={declarations} portion={portion} unit={data.porcaoUnidade} />
                            {broken && <Grid rows={nutrients.slice(5)} declarations={declarations} portion={portion} unit={data.porcaoUnidade} />}
                        </div>
                        {note}
                    </div>
                </div>
            )}
        </div>
    );
});
