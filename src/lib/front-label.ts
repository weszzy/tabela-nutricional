import type { NutriFormData } from "./schema";
import { atingeLimitePor100 } from "./calculations";

export const FRONT_RULE_VERSION = "BR-RDC429-2020-IN75-2020-XV-XVIII-RDC729-2022" as const;

export const criticalNutrients = ["acucaresAdicionados", "gordurasSaturadas", "sodio"] as const;
export type CriticalNutrient = typeof criticalNutrients[number];
export const criticalLabels: Record<CriticalNutrient, string> = {
    acucaresAdicionados: "Açúcar adicionado", gordurasSaturadas: "Gordura saturada", sodio: "Sódio",
};

export const conditionalCategories = {
    plants: "Frutas, hortaliças, leguminosas, tubérculos, cereais, nozes, castanhas, sementes e cogumelos",
    flour: "Farinhas",
    meat: "Carnes e pescados embalados, refrigerados ou congelados",
    eggs: "Ovos",
    fermentedMilk: "Leites fermentados",
    cheese: "Queijos",
} as const;

export const prohibitedCategories = {
    milk: "Leites de animais mamíferos", powderedMilk: "Leite em pó", oil: "Azeite e óleos vegetais prensados a frio ou refinados",
    salt: "Sal para consumo humano", infantFormula: "Fórmulas infantis", enteral: "Fórmulas para nutrição enteral",
    weightControl: "Alimentos para controle de peso", supplement: "Suplementos alimentares", alcohol: "Bebidas alcoólicas",
    industrial: "Produtos exclusivamente para processamento industrial", foodService: "Produtos exclusivamente para serviços de alimentação",
    additives: "Aditivos e coadjuvantes de tecnologia", metabolicFormula: "Fórmulas dietoterápicas para erros inatos do metabolismo",
} as const;

export type FrontCategory = "general" | "bottledWater" | keyof typeof conditionalCategories | keyof typeof prohibitedCategories;
export type PreparedComposition = {
    unit: "g" | "ml" | "";
    nutrients: Record<CriticalNutrient, number | null>;
};
export type FrontContext = {
    category: FrontCategory | "";
    packaging: "retail" | "request" | "ownStore" | "multiple" | "unpackaged" | "";
    preparation: "asSold" | "requiresPreparation" | "";
    panelArea: number | null;
    altered: Record<CriticalNutrient, boolean | null>;
    preparedComposition?: PreparedComposition;
};

export const emptyFrontContext: FrontContext = {
    category: "", packaging: "", preparation: "", panelArea: null,
    altered: { acucaresAdicionados: null, gordurasSaturadas: null, sodio: null },
};

type Status = "obrigatoria" | "opcional" | "dispensada" | "vedada" | "naoAplicavel" | "indeterminada";
export type FrontDecision = {
    status: Status;
    nutrients: CriticalNutrient[];
    reason: string;
    version: typeof FRONT_RULE_VERSION;
    panelArea: number | null;
    occupancyPercent: number | null;
    targetArea: number | null;
};

export const isConditionalCategory = (category: FrontContext["category"]) => Object.hasOwn(conditionalCategories, category);
export const isProhibitedCategory = (category: FrontContext["category"]) => Object.hasOwn(prohibitedCategories, category);

export type FrontOrientation = "vertical" | "horizontal";

export type FrontArtworkSize = { widthMm: number; heightMm: number };

// A conservative rectangular arrangement in the explicitly available area.
// The input already includes the identification above each individual artwork.
export function frontPanelArrangement(sizes: readonly FrontArtworkSize[], widthMm: number, heightMm: number, panelArea: number) {
    const valid = (value: number) => Number.isFinite(value) && value > 0;
    if (!sizes.length || ![widthMm, heightMm, panelArea].every(valid) ||
        sizes.some(size => !valid(size.widthMm) || !valid(size.heightMm))) return null;
    if (widthMm * heightMm > panelArea * 50) return null;
    const row = { widthMm: sizes.reduce((sum, size) => sum + size.widthMm, 0), heightMm: Math.max(...sizes.map(size => size.heightMm)) };
    const column = { widthMm: Math.max(...sizes.map(size => size.widthMm)), heightMm: sizes.reduce((sum, size) => sum + size.heightMm, 0) };
    const fits = (size: FrontArtworkSize) => size.widthMm <= widthMm && size.heightMm <= heightMm;
    return { row, column, fitsRow: fits(row), fitsColumn: fits(column) };
}

// RDC 429, art. 20, §§ 5º e 6º. A dispensa depende de uma condição
// confirmada na embalagem real; composição e demais regras continuam válidas.
export function applyMultipleExemption(decision: FrontDecision, scope: "outer" | "unit", confirmed: boolean): FrontDecision {
    if (!confirmed || decision.status !== "obrigatoria") return decision;
    return { ...decision, status: "opcional", reason: scope === "outer"
        ? "A declaração externa não é obrigatória quando todas as lupas aplicáveis nas unidades podem ser lidas sem abrir a embalagem (art. 20, § 5º)."
        : "A declaração na unidade não é obrigatória quando ela não pode ser ofertada separadamente e sua lupa consta na embalagem múltipla (art. 20, § 6º)." };
}

// The published Anvisa artwork has 19.0895 pt text at its original scale.
// The outer dimensions correspond to the vector assets generated from that artwork.
export function frontArtwork(decision: FrontDecision, orientation: FrontOrientation) {
    if (!["obrigatoria", "opcional"].includes(decision.status) || !decision.nutrients.length) return null;
    const mask = criticalNutrients.reduce((sum, key, index) => sum + (decision.nutrients.includes(key) ? 1 << index : 0), 0);
    const count = decision.nutrients.length + 1;
    const horizontal = orientation === "horizontal";
    const width = (horizontal ? count : 1) * 109.313 + (horizontal ? count - 1 : 0) * 4.51 + 13.38;
    const height = (horizontal ? 1 : count) * 40.993 + (horizontal ? 0 : count - 1) * 4.51 + 13.38;
    const path = `/front-label/${mask}-${orientation}.svg`;
    if (decision.panelArea === null) return { path, dimensions: null };
    const mmPerPoint = 25.4 / 72;
    const areaAtOriginalSize = width * height * mmPerPoint ** 2 / 100;
    const calculatedFont = decision.targetArea === null ? 9 : 19.0895 * Math.sqrt(decision.targetArea / areaAtOriginalSize);
    // Article 22 overrides the percentage when the prescribed font range is exceeded.
    const font = Math.min(decision.panelArea > 100 ? 15 : 9, Math.max(decision.panelArea > 100 ? 9 : 0, calculatedFont));
    const scale = font / 19.0895 * mmPerPoint;
    return { path, dimensions: { widthMm: width * scale, heightMm: height * scale, fontPt: font, actualArea: width * height * scale ** 2 / 100 } };
}

export function classifyFrontLabel(data: NutriFormData | null, context: FrontContext): FrontDecision {
    const area = context.panelArea;
    const validArea = area !== null && Number.isFinite(area) && area > 0 ? area : null;
    const decision = (status: Status, reason: string, nutrients: CriticalNutrient[] = []): FrontDecision => {
        const occupancyPercent = validArea !== null && validArea >= 35 && nutrients.length > 0
            ? (nutrients.length + 1) * (validArea <= 100 ? 1.75 : 1) : null;
        return { status, reason, nutrients, version: FRONT_RULE_VERSION, panelArea: validArea, occupancyPercent,
            targetArea: occupancyPercent === null ? null : validArea! * occupancyPercent / 100 };
    };
    if (context.category === "bottledWater") return decision("naoAplicavel", "Águas envasadas abrangidas pela RDC 717/2022 estão fora do escopo da RDC 429/2020 (art. 2º).");
    if (context.packaging === "unpackaged") return decision("naoAplicavel", "Alimentos comercializados sem embalagem estão fora do escopo dos arts. 1º e 2º da RDC 429/2020.");
    if (context.category !== "general" && !isConditionalCategory(context.category) && !isProhibitedCategory(context.category)) return decision("indeterminada", "Informe a categoria do alimento (Anexo XVI).");
    if (context.packaging === "multiple") return decision("indeterminada", "Embalagens múltiplas exigem avaliação das unidades e do consumo conjunto (art. 20).");
    if (isProhibitedCategory(context.category)) return decision("vedada", "Categoria com declaração frontal vedada pelo Anexo XVI.");
    const conditional = isConditionalCategory(context.category);
    if (conditional && criticalNutrients.some(key => typeof context.altered[key] !== "boolean")) {
        return decision("indeterminada", "Confirme, para cada nutriente, se a adição de ingredientes alterou seu valor original (art. 18, § 2º).");
    }
    if (conditional && criticalNutrients.every(key => !context.altered[key])) {
        return decision("vedada", "Categoria do Anexo XVI, sem alteração dos nutrientes críticos por ingredientes nas condições do art. 18, § 2º.");
    }
    if (!["retail", "request", "ownStore"].includes(context.packaging)) return decision("indeterminada", "Informe como o alimento é embalado (art. 18).");
    if (!["asSold", "requiresPreparation"].includes(context.preparation)) return decision("indeterminada", "Informe se o produto é vendido pronto ou requer preparo com adição de ingredientes (art. 19).");
    const prepared = context.preparation === "requiresPreparation";
    const composition = prepared ? context.preparedComposition : data && { unit: data.porcaoUnidade, nutrients: data };
    if (!composition || !["g", "ml"].includes(composition.unit) || criticalNutrients.some(key => {
        const value = composition.nutrients[key];
        return value === null || !Number.isFinite(value) || value < 0;
    })) {
        return decision("indeterminada", prepared
            ? "Informe a composição por 100 g ou 100 ml do alimento pronto para consumo, excluindo a contribuição nutricional dos ingredientes adicionados no preparo (art. 19)."
            : "Preencha a composição nutricional e a porção de referência.");
    }
    const portion = prepared ? 100 : data!.porcaoQtd;
    const limits = composition.unit === "g" ? [15, 6, 600] : [7.5, 3, 300];
    const results = criticalNutrients.map((key, index) => atingeLimitePor100(composition.nutrients[key]!, portion, limits[index]));
    if (results.some(result => result === null)) return decision("indeterminada", "A composição não permite comparar os limites do Anexo XV.");
    const nutrients = criticalNutrients.filter((key, index) => results[index] && (!conditional || context.altered[key]));
    if (!nutrients.length) return decision("dispensada", "Nenhum nutriente elegível atinge o limite do Anexo XV.");
    if (context.packaging === "request" || context.packaging === "ownStore" || (validArea !== null && validArea < 35)) {
        return decision("opcional", "Há nutriente acima ou igual ao limite, mas o enquadramento torna a declaração opcional (art. 18, § 3º).", nutrients);
    }
    if (validArea === null) return decision("indeterminada", "Informe a área do painel principal para verificar a hipótese de declaração opcional abaixo de 35 cm².");
    return decision("obrigatoria", "A composição atinge os limites do Anexo XV e não foi indicada hipótese de declaração opcional ou vedada.", nutrients);
}
