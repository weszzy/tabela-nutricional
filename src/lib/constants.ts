// IN 75/2020, Anexo II: alimentos em geral.
export const VDR_PROFILE = "BR-IN75-2020-ANEXO-II-GERAL" as const;
export const VALORES_DIARIOS = {
    valorEnergetico: 2000,
    carboidratos: 300,
    acucaresAdicionados: 50,
    proteinas: 50,
    gordurasTotais: 65,
    gordurasSaturadas: 20,
    gordurasTrans: 2,
    fibrasAlimentares: 25,
    sodio: 2000,
};

export type NutrienteKey = keyof typeof VALORES_DIARIOS;
