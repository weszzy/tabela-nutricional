import { nutriSchema, type NutriFormData } from "./schema";
import { LIMITES_NAO_SIGNIFICATIVOS } from "./calculations";

export const layouts = {
    vertical: "Vertical",
    horizontal: "Horizontal",
    verticalBroken: "Vertical quebrado",
    horizontalBroken: "Horizontal quebrado",
    linear: "Linear",
} as const;

export type LabelLayout = keyof typeof layouts;

export type AggregateProduct = { name: string; data: NutriFormData };

// RDC 429, arts. 13 §2º and 15 §2º: distinct foods consumed independently.
export function aggregateProduct(name: string, input: unknown): AggregateProduct | null {
    const normalized = name.trim().replace(/\s+/g, " ").normalize("NFC");
    const parsed = nutriSchema.safeParse(input);
    return normalized && normalized.length <= 120 && parsed.success && prepareLabelData(parsed.data)
        ? { name: normalized, data: parsed.data }
        : null;
}

export function canUseAggregate(products: readonly AggregateProduct[], confirmed: boolean): boolean {
    return confirmed && products.length >= 2 && products.every(product => aggregateProduct(product.name, product.data) !== null)
        && new Set(products.map(product => product.name.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR"))).size === products.length;
}

// RDC 429, arts. 3 XII, 9, 10, 11 e 12; IN 75, Anexo VI.
// A entrada representa a porção de referência e o número bruto dessas porções.
export function formatPortionCount(count: number): string | null {
    if (!Number.isFinite(count) || count <= 2) return null;
    return Number.isInteger(count) ? String(count) : `Cerca de ${Math.round(count)}`;
}

export function canUseLayout(layout: LabelLayout, compactationInsufficient: boolean): boolean {
    return layout !== "linear" || compactationInsufficient;
}

// Multiplica a representação decimal de entrada sem introduzir erro intermediário
// de ponto flutuante (por exemplo, 0,1 × 0,2 deve resultar em 0,02).
function multiplyDecimal(a: number, b: number): number {
    const parts = (n: number) => {
        const [mantissa, exponent = "0"] = String(n).split("e");
        const [whole, fraction = ""] = mantissa.split(".");
        return { coefficient: BigInt(whole + fraction), exponent: Number(exponent) - fraction.length };
    };
    const left = parts(a);
    const right = parts(b);
    return Number(`${left.coefficient * right.coefficient}e${left.exponent + right.exponent}`);
}

function gcd(a: bigint, b: bigint): bigint {
    while (b !== BigInt(0)) [a, b] = [b, a % b];
    return a;
}

export function formatHouseholdMeasure(measure: string): string | null {
    const match = measure.match(/^(?:(\d+) )?(\d+)\/(\d+)(\s+.+)$/);
    const decimal = measure.match(/^(\d+)[,.](\d+)(\s+.+)$/);
    if (!match && !decimal) return measure;
    const denominator = match ? BigInt(match[3]) : BigInt(10) ** BigInt(decimal![2].length);
    if (denominator === BigInt(0)) return null;
    const numerator = match
        ? BigInt(match[1] ?? "0") * denominator + BigInt(match[2])
        : BigInt(decimal![1]) * denominator + BigInt(decimal![2]);
    if (numerator === BigInt(0)) return null;
    const divisor = gcd(numerator, denominator);
    const reducedDenominator = denominator / divisor;
    const reducedNumerator = numerator / divisor;
    const quantity = reducedDenominator === BigInt(1) ? String(reducedNumerator) : `${reducedNumerator}/${reducedDenominator}`;
    return quantity + (match?.[4] ?? decimal![3]);
}

export function prepareLabelData(input: NutriFormData): NutriFormData | null {
    if (input.porcoesPorEmbalagem > 2) {
        const measure = formatHouseholdMeasure(input.medidaCaseira);
        return measure === null ? null : { ...input, medidaCaseira: measure };
    }
    const multiplier = input.porcoesPorEmbalagem;
    const data = { ...input, porcaoQtd: multiplyDecimal(input.porcaoQtd, multiplier), medidaCaseira: "1 embalagem" };
    for (const nutrient of Object.keys(LIMITES_NAO_SIGNIFICATIVOS) as (keyof typeof LIMITES_NAO_SIGNIFICATIVOS)[]) {
        data[nutrient] = multiplyDecimal(input[nutrient], multiplier);
    }
    return data.porcaoQtd > 0 && Object.values(data).every(value => typeof value !== "number" || Number.isFinite(value)) ? data : null;
}

export function formatPortionQuantity(quantity: number): string {
    return String(quantity).replace(".", ",");
}
