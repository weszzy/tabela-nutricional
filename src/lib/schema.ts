import { z } from "zod";

const decimal = (minimum: number) =>
    z.union([
        z.number(),
        z.string().trim().regex(/^-?\d+(?:[.,]\d+)?$/, "Informe um número válido").transform(value => Number(value.replace(",", "."))),
    ]).pipe(z.number().finite().min(minimum, minimum === 0 ? "Informe um valor não negativo" : "Informe um valor maior ou igual a 0,1"));

export const nutriSchema = z.object({
    porcaoQtd: decimal(0.1),
    porcaoUnidade: z.enum(["g", "ml"]),
    medidaCaseira: z.string().trim().min(1, "Informe a medida caseira"),
    porcoesPorEmbalagem: decimal(0.1),
    valorEnergetico: decimal(0),
    carboidratos: decimal(0),
    acucaresTotais: decimal(0),
    acucaresAdicionados: decimal(0),
    proteinas: decimal(0),
    gordurasTotais: decimal(0),
    gordurasSaturadas: decimal(0),
    gordurasTrans: decimal(0),
    fibrasAlimentares: decimal(0),
    sodio: decimal(0),
}).superRefine((data, ctx) => {
    const exceeds = (part: number, total: number) =>
        !Number.isFinite(part) || part - total > Number.EPSILON * Math.max(part, total) * 2;
    if (exceeds(data.acucaresTotais, data.carboidratos)) {
        ctx.addIssue({ code: "custom", path: ["acucaresTotais"], message: "Açúcares totais não podem exceder os carboidratos" });
    }
    if (exceeds(data.acucaresAdicionados, data.acucaresTotais)) {
        ctx.addIssue({ code: "custom", path: ["acucaresAdicionados"], message: "Açúcares adicionados não podem exceder os açúcares totais" });
    }
    if (exceeds(data.gordurasSaturadas + data.gordurasTrans, data.gordurasTotais)) {
        ctx.addIssue({ code: "custom", path: ["gordurasSaturadas"], message: "A soma das gorduras saturadas e trans não pode exceder as gorduras totais" });
    }
});

export type NutriFormInput = z.input<typeof nutriSchema>;
export type NutriFormData = z.output<typeof nutriSchema>;
