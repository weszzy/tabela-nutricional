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
function decimalParts(n: number) {
    const [mantissa, exponent = "0"] = String(n).split("e");
    const [whole, fraction = ""] = mantissa.split(".");
    return { coefficient: BigInt(whole + fraction), exponent: Number(exponent) - fraction.length };
}

function multiplyDecimal(a: number, b: number): number {
    const left = decimalParts(a);
    const right = decimalParts(b);
    return Number(`${left.coefficient * right.coefficient}e${left.exponent + right.exponent}`);
}

function sumDecimals(values: readonly number[]): number {
    const parts = values.map(decimalParts);
    const exponent = Math.min(...parts.map(part => part.exponent));
    const coefficient = parts.reduce((sum, part) => sum + part.coefficient * BigInt(10) ** BigInt(part.exponent - exponent), BigInt(0));
    return Number(`${coefficient}e${exponent}`);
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

type CombinedOptions = { unit: "" | "g" | "ml"; quantity: string; measure: string };
type CombinedResult = { data: NutriFormData; error: null } | { data: null; error: string };

// RDC 429, arts. 9 IV, 13 §3º e 20 §4º: soma das porções declaradas.
export function combineProducts(products: readonly AggregateProduct[], options: CombinedOptions): CombinedResult {
    if (!canUseAggregate(products, true)) return { data: null, error: "Adicione pelo menos dois alimentos distintos com dados válidos." };
    const portions = products.map(product => prepareLabelData(product.data)!);
    const counts = portions.map(portion => portion.porcoesPorEmbalagem <= 2 ? 1 : portion.porcoesPorEmbalagem);
    if (!counts.every(count => count === counts[0])) return { data: null, error: "As unidades não têm o mesmo número de porções combináveis. Confira a quantidade de cada alimento no conjunto com o responsável técnico." };
    const sameUnit = portions.every(portion => portion.porcaoUnidade === portions[0].porcaoUnidade);
    if (!sameUnit && (!options.unit || !options.quantity.trim())) return { data: null, error: "Para combinar g e ml, informe a quantidade total medida da porção combinada e sua unidade." };
    const composition = {
        ...portions[0],
        porcaoQtd: sameUnit ? sumDecimals(portions.map(portion => portion.porcaoQtd)) : options.quantity,
        porcaoUnidade: sameUnit ? portions[0].porcaoUnidade : options.unit,
        porcoesPorEmbalagem: counts[0],
        medidaCaseira: counts[0] === 1 ? "1 embalagem" : options.measure,
    };
    for (const nutrient of Object.keys(LIMITES_NAO_SIGNIFICATIVOS) as (keyof typeof LIMITES_NAO_SIGNIFICATIVOS)[]) {
        composition[nutrient] = sumDecimals(portions.map(portion => portion[nutrient]));
    }
    const parsed = nutriSchema.safeParse(composition);
    if (!parsed.success || !prepareLabelData(parsed.data)) return { data: null, error: "Confira a quantidade total, a medida caseira e os nutrientes da combinação." };
    return { data: parsed.data, error: null };
}

export function formatPortionQuantity(quantity: number): string {
    return String(quantity).replace(".", ",");
}
