import { describe, expect, it } from "vitest";
import { aggregateProduct, canUseAggregate, canUseLayout, formatHouseholdMeasure, formatPortionCount, prepareLabelData, layouts } from "./label-layout";
import { calcularDeclaracoes } from "./calculations";
import type { NutriFormData } from "./schema";

const data: NutriFormData = {
    porcaoQtd: 25, porcaoUnidade: "g", porcoesPorEmbalagem: 3, medidaCaseira: "1 fatia",
    valorEnergetico: 100, carboidratos: 10, acucaresTotais: 5, acucaresAdicionados: 2,
    proteinas: 0.1, gordurasTotais: 3, gordurasSaturadas: 1, gordurasTrans: 0, fibrasAlimentares: 1, sodio: 20,
};

describe("modelo agregado", () => {
    it("exige confirmação, pelo menos dois alimentos distintos e dados válidos", () => {
        const first = aggregateProduct("  Biscoito   de aveia ", data)!;
        const second = aggregateProduct("Bebida", { ...data, porcaoUnidade: "ml" })!;
        expect(first.name).toBe("Biscoito de aveia");
        expect(canUseAggregate([first, second], true)).toBe(true);
        expect(canUseAggregate([first, second], false)).toBe(false);
        expect(canUseAggregate([first], true)).toBe(false);
        expect(canUseAggregate([first, { ...second, name: "BISCOITO DE AVEIA" }], true)).toBe(false);
        expect(aggregateProduct("", data)).toBeNull();
        expect(aggregateProduct("Outro", { ...data, sodio: -1 })).toBeNull();
    });
});

describe("IN 75, Anexo VI: número de porções", () => {
    it.each([[0.5, null], [1, null], [2, null], [2.1, "Cerca de 2"], [2.49, "Cerca de 2"], [2.5, "Cerca de 3"], [3, "3"], [3.01, "Cerca de 3"], [3.5, "Cerca de 4"]])("%s → %s", (count, text) => {
        expect(formatPortionCount(count as number)).toBe(text);
    });
    it("declara conteúdo total e medida embalagem em embalagem individual", () => {
        const original = { ...data, porcoesPorEmbalagem: 1.5 };
        const prepared = prepareLabelData(original)!;
        expect(prepared).toMatchObject({ porcaoQtd: 37.5, medidaCaseira: "1 embalagem", valorEnergetico: 150, proteinas: 0.15, sodio: 30 });
        expect(calcularDeclaracoes(prepared).valorEnergetico).toMatchObject({ por100: "400", porcao: "150" });
        expect(calcularDeclaracoes(original, original.porcoesPorEmbalagem).valorEnergetico).toMatchObject({ por100: "400", porcao: "150" });
        expect(original).toMatchObject({ porcaoQtd: 25, valorEnergetico: 100, medidaCaseira: "1 fatia" });
    });
    it("mantém composição e porção de referência acima de duas porções", () => {
        expect(prepareLabelData({ ...data, porcoesPorEmbalagem: 2.01 })).toEqual({ ...data, porcoesPorEmbalagem: 2.01 });
    });
    it("bloqueia escala não representável", () => {
        expect(prepareLabelData({ ...data, porcaoQtd: Number.MAX_VALUE, porcoesPorEmbalagem: 2 })).toBeNull();
    });
});

describe("RDC 429, art. 11 e art. 17", () => {
    it.each([["0,5 xícara", "1/2 xícara"], ["2/4 fatia", "1/2 fatia"], ["1 2/4 colher", "3/2 colher"], ["1 unidade", "1 unidade"], ["1/0 copo", null], ["0/2 copo", null]])("medida %s → %s", (input, result) => {
        expect(formatHouseholdMeasure(input as string)).toBe(result);
    });
    it("exige confirmação de insuficiência de compactação apenas para o linear", () => {
        expect(Object.keys(layouts).filter(layout => !canUseLayout(layout as keyof typeof layouts, false))).toEqual(["linear"]);
        expect(canUseLayout("linear", true)).toBe(true);
    });
});
