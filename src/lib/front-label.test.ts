import { describe, expect, it } from "vitest";
import { applyMultipleExemption, classifyFrontLabel, conditionalCategories, criticalNutrients, emptyFrontContext, frontArtwork, frontPanelArrangement, prohibitedCategories, type FrontContext, type FrontCategory } from "./front-label";
import { readFileSync } from "node:fs";
import type { NutriFormData } from "./schema";

const data: NutriFormData = {
    porcaoQtd: 25, porcaoUnidade: "g", porcoesPorEmbalagem: 4, medidaCaseira: "1 unidade",
    valorEnergetico: 100, carboidratos: 10, acucaresTotais: 5, acucaresAdicionados: 0,
    proteinas: 1, gordurasTotais: 3, gordurasSaturadas: 0, gordurasTrans: 0, fibrasAlimentares: 1, sodio: 0,
};

const context: FrontContext = { ...emptyFrontContext, category: "general", packaging: "retail", preparation: "asSold", panelArea: 100 };

describe("encaixe simultâneo de lupas identificadas", () => {
    const sizes = [{ widthMm: 30, heightMm: 20 }, { widthMm: 35, heightMm: 25 }];
    it("verifica as duas disposições sem sobreposição", () => {
        expect(frontPanelArrangement(sizes, 65, 25, 100)).toEqual({
            row: { widthMm: 65, heightMm: 25 }, column: { widthMm: 35, heightMm: 45 },
            fitsRow: true, fitsColumn: false,
        });
        expect(frontPanelArrangement(sizes, 35, 45, 100)).toMatchObject({ fitsRow: false, fitsColumn: true });
        expect(frontPanelArrangement(sizes, 40, 35, 100)).toMatchObject({ fitsRow: false, fitsColumn: false });
    });
    it("rejeita dimensões inválidas ou incompatíveis com metade do painel", () => {
        expect(frontPanelArrangement(sizes, 100, 51, 100)).toBeNull();
        expect(frontPanelArrangement(sizes, 0, 40, 100)).toBeNull();
        expect(frontPanelArrangement(sizes, 40, Infinity, 100)).toBeNull();
        expect(frontPanelArrangement([{ widthMm: NaN, heightMm: 5 }], 40, 40, 100)).toBeNull();
        expect(frontPanelArrangement([], 40, 40, 100)).toBeNull();
    });
});

describe("IN 75, Anexos XV e XVIII", () => {
    it.each([
        ["g", "acucaresAdicionados", 3.75], ["g", "gordurasSaturadas", 1.5], ["g", "sodio", 150],
        ["ml", "acucaresAdicionados", 1.875], ["ml", "gordurasSaturadas", 0.75], ["ml", "sodio", 75],
    ] as const)("limite bruto por 100 %s de %s, na porção: %s", (unit, nutrient, limit) => {
        expect(classifyFrontLabel({ ...data, porcaoUnidade: unit, [nutrient]: limit - 0.00001 }, context).status).toBe("dispensada");
        for (const value of [limit, limit + 0.00001]) {
            expect(classifyFrontLabel({ ...data, porcaoUnidade: unit, [nutrient]: value }, context)).toMatchObject({ status: "obrigatoria", nutrients: [nutrient] });
        }
    });

    it.each([1, 2, 3, 4, 5, 6, 7])("gera a combinação ordenada %i e o percentual por painel", mask => {
        const keys = criticalNutrients.filter((_, i) => (mask & (1 << i)) !== 0);
        const composition = { ...data, acucaresAdicionados: mask & 1 ? 3.75 : 0, gordurasSaturadas: mask & 2 ? 1.5 : 0, sodio: mask & 4 ? 150 : 0 };
        expect(classifyFrontLabel(composition, context)).toMatchObject({ status: "obrigatoria", nutrients: keys, occupancyPercent: (keys.length + 1) * 1.75, targetArea: (keys.length + 1) * 1.75 });
        expect(classifyFrontLabel(composition, { ...context, panelArea: 200 })).toMatchObject({ occupancyPercent: keys.length + 1, targetArea: (keys.length + 1) * 2 });
        for (const orientation of ["vertical", "horizontal"] as const) {
            const art = frontArtwork(classifyFrontLabel(composition, context), orientation)!;
            expect(art.path).toBe(`/front-label/${mask}-${orientation}.svg`);
            const svg = readFileSync(`public${art.path}`, "utf8");
            expect(svg).toContain("<svg");
            expect(svg).not.toMatch(/<(?:text|use|image|script)\b/);
            const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) ?? [];
            expect(art.dimensions!.widthMm / art.dimensions!.heightMm).toBeCloseTo(Number(w) / Number(h), 4);
            expect(art.dimensions!.fontPt).toBeLessThanOrEqual(9);
        }
    });

    it("não altera a decisão quando a embalagem é individual", () => {
        const composition = { ...data, acucaresAdicionados: 3.75 };
        expect(classifyFrontLabel({ ...composition, porcoesPorEmbalagem: 0.5 }, context)).toEqual(classifyFrontLabel(composition, context));
    });
});

describe("RDC 429, arts. 18–20 e Anexo XVI", () => {
    const high = { ...data, acucaresAdicionados: 5, gordurasSaturadas: 2, sodio: 200 };
    it("aplica as dispensas do art. 20 apenas com confirmação, sem alterar a composição ou decisão pendente", () => {
        const required = classifyFrontLabel(high, context);
        for (const scope of ["outer", "unit"] as const) {
            expect(applyMultipleExemption(required, scope, false)).toEqual(required);
            expect(applyMultipleExemption(required, scope, true)).toMatchObject({ status: "opcional", nutrients: required.nutrients, panelArea: 100, targetArea: required.targetArea });
            for (const changes of [{ category: "" }, { category: "milk" }] as const) {
                const unchanged = classifyFrontLabel(high, { ...context, ...changes });
                expect(applyMultipleExemption(unchanged, scope, true)).toEqual(unchanged);
            }
        }
    });
    it("mantém indeterminação para informações ausentes e casos especiais", () => {
        for (const changes of [{ category: "" }, { packaging: "" }, { packaging: "multiple" }, { preparation: "" }, { preparation: "requiresPreparation" }, { panelArea: null }, { panelArea: 0 } ] as const) {
            expect(classifyFrontLabel(high, { ...context, ...changes }).status).toBe("indeterminada");
        }
        expect(classifyFrontLabel(null, context).status).toBe("indeterminada");
    });

    it("distingue águas envasadas fora do escopo das categorias vedadas", () => {
        const result = classifyFrontLabel(high, { ...context, category: "bottledWater" });
        expect(result).toMatchObject({ status: "naoAplicavel", nutrients: [] });
        expect(frontArtwork(result, "vertical")).toBeNull();
        expect(classifyFrontLabel(high, { ...context, packaging: "unpackaged" })).toMatchObject({ status: "naoAplicavel", nutrients: [] });
    });

    it("usa exclusivamente a base preparada e exige todos os valores e a unidade", () => {
        const preparation = { ...context, preparation: "requiresPreparation" as const };
        const nutrients = { acucaresAdicionados: 7.5, gordurasSaturadas: 2.99, sodio: 300 };
        const preparedComposition = { unit: "ml" as const, nutrients };
        expect(classifyFrontLabel(high, { ...preparation, preparedComposition })).toMatchObject({ status: "obrigatoria", nutrients: ["acucaresAdicionados", "sodio"] });
        expect(classifyFrontLabel(high, { ...preparation, preparedComposition: { ...preparedComposition, unit: "g" } }).status).toBe("dispensada");
        for (const value of [null, -1, Infinity, NaN]) {
            expect(classifyFrontLabel(high, { ...preparation, preparedComposition: { ...preparedComposition, nutrients: { ...nutrients, sodio: value } } }).status).toBe("indeterminada");
        }
        expect(classifyFrontLabel(high, { ...preparation, preparedComposition: { ...preparedComposition, unit: "" } }).status).toBe("indeterminada");
    });

    it.each(Object.keys(prohibitedCategories) as FrontCategory[])("veda a categoria %s independentemente do limiar", category => {
        expect(classifyFrontLabel(high, { ...context, category })).toMatchObject({ status: "vedada", nutrients: [] });
    });

    it.each(Object.keys(conditionalCategories) as FrontCategory[])("considera somente nutrientes alterados da categoria %s", category => {
        const altered = { acucaresAdicionados: false, gordurasSaturadas: false, sodio: false };
        expect(classifyFrontLabel(high, { ...context, category }).status).toBe("indeterminada");
        expect(classifyFrontLabel(high, { ...context, category, altered }).status).toBe("vedada");
        expect(classifyFrontLabel(high, { ...context, category, altered: { ...altered, sodio: true } })).toMatchObject({ status: "obrigatoria", nutrients: ["sodio"] });
    });

    it("separa o painel menor que 35 cm² do limite inclusivo e das vendas opcionais", () => {
        expect(classifyFrontLabel(high, { ...context, panelArea: 34.999 })).toMatchObject({ status: "opcional", targetArea: null });
        expect(classifyFrontLabel(high, { ...context, panelArea: 35 })).toMatchObject({ status: "obrigatoria", occupancyPercent: 7 });
        for (const packaging of ["request", "ownStore"] as const) {
            expect(classifyFrontLabel(high, { ...context, packaging, panelArea: null })).toMatchObject({ status: "opcional", nutrients: criticalNutrients });
        }
        expect(classifyFrontLabel(data, { ...context, panelArea: null }).status).toBe("dispensada");
    });

    it("aplica os limites de fonte do art. 22 e não exporta decisão pendente", () => {
        const artFor = (area: number) => frontArtwork(classifyFrontLabel(high, { ...context, panelArea: area }), "vertical")!;
        expect(artFor(100).dimensions!.fontPt).toBeLessThanOrEqual(9);
        expect(artFor(101).dimensions!.fontPt).toBeGreaterThanOrEqual(9);
        expect(artFor(10000).dimensions!.fontPt).toBe(15);
        expect(frontArtwork(classifyFrontLabel(high, { ...context, panelArea: null }), "vertical")).toBeNull();
        expect(frontArtwork(classifyFrontLabel(data, context), "vertical")).toBeNull();
        expect(frontArtwork(classifyFrontLabel(high, { ...context, packaging: "request", panelArea: null }), "vertical")?.dimensions).toBeNull();
    });
});
