import { describe, it, expect } from "vitest";
import { nutriSchema } from "./schema";

const valid = {
    porcaoQtd: 100,
    porcaoUnidade: "g",
    medidaCaseira: "1 fatia",
    porcoesPorEmbalagem: 10,
    valorEnergetico: 200,
    carboidratos: 30,
    acucaresTotais: 10,
    acucaresAdicionados: 5,
    proteinas: 8,
    gordurasTotais: 5,
    gordurasSaturadas: 2,
    gordurasTrans: 0,
    fibrasAlimentares: 3,
    sodio: 150,
};

describe("nutriSchema", () => {
    it("valida uma composição completa", () => {
        expect(nutriSchema.parse(valid)).toEqual(valid);
    });

    it.each(Object.keys(valid))("exige o campo %s", (key) => {
        const data = { ...valid };
        delete data[key as keyof typeof data];
        expect(nutriSchema.safeParse(data).success).toBe(false);
    });

    it.each([0, -1, 0.05, "", " ", NaN, Infinity, -Infinity])("rejeita porção inválida %s", (value) => {
        expect(nutriSchema.safeParse({ ...valid, porcaoQtd: value }).success).toBe(false);
        expect(nutriSchema.safeParse({ ...valid, porcoesPorEmbalagem: value }).success).toBe(false);
    });

    it.each([-1, "-2", "", " ", NaN, Infinity, -Infinity, null, false, "NaN", "Infinity", "1e3", "0x10", "1,2,3"])("rejeita nutriente inválido %s", (value) => {
        expect(nutriSchema.safeParse({ ...valid, proteinas: value }).success).toBe(false);
    });

    it("aceita zero explícito em todos os nutrientes", () => {
        const data = { ...valid };
        for (const key of Object.keys(data).slice(4)) Object.assign(data, { [key]: 0 });
        expect(nutriSchema.parse(data)).toEqual(data);
        expect(nutriSchema.parse({ ...data, proteinas: "0" }).proteinas).toBe(0);
    });

    it("normaliza decimais brasileiros, unidade e medida", () => {
        expect(nutriSchema.parse({ ...valid, porcaoQtd: "0,1", porcoesPorEmbalagem: "1.5", porcaoUnidade: "ml", medidaCaseira: " 1 copo ", proteinas: " 8,5 " })).toMatchObject({
            porcaoQtd: 0.1, porcoesPorEmbalagem: 1.5, porcaoUnidade: "ml", medidaCaseira: "1 copo", proteinas: 8.5,
        });
    });

    it.each(["", "  "])("rejeita medida caseira vazia %s", (medidaCaseira) => {
        expect(nutriSchema.safeParse({ ...valid, medidaCaseira }).success).toBe(false);
    });

    it("rejeita unidade inválida", () => {
        expect(nutriSchema.safeParse({ ...valid, porcaoUnidade: "kg" }).success).toBe(false);
    });

    it.each([
        [{ acucaresTotais: 31 }, "acucaresTotais"],
        [{ acucaresAdicionados: 11 }, "acucaresAdicionados"],
        [{ gordurasSaturadas: 4, gordurasTrans: 2 }, "gordurasSaturadas"],
        [{ gordurasTotais: Number.MAX_VALUE, gordurasSaturadas: Number.MAX_VALUE, gordurasTrans: Number.MAX_VALUE }, "gordurasSaturadas"],
    ])("sinaliza relação impossível %j", (override, field) => {
        const result = nutriSchema.safeParse({ ...valid, ...override });
        expect(result.success).toBe(false);
        if (!result.success) expect(result.error.issues.some(issue => issue.path[0] === field)).toBe(true);
    });

    it("tolera somente erro de representação numérica na soma", () => {
        expect(nutriSchema.safeParse({ ...valid, gordurasTotais: 0.3, gordurasSaturadas: 0.1, gordurasTrans: 0.2 }).success).toBe(true);
    });
});
