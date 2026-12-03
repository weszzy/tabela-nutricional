import { VALORES_DIARIOS, NutrienteKey } from "./constants";
import type { NutriFormData } from "./schema";

type Constituinte = NutrienteKey | "acucaresTotais";
type Unidade = "kcal" | "g" | "mg";

// IN 75/2020, Anexos III e IV; RDC 429/2020, arts. 7 e 12.
// Perfil limitado aos constituintes obrigatórios de alimentos em geral.
export const DECLARATION_PROFILE = "BR-IN75-2020-ANEXOS-III-IV-GERAL" as const;
export const LIMITES_NAO_SIGNIFICATIVOS = {
    valorEnergetico: 4,
    carboidratos: 0.5,
    acucaresTotais: 0.5,
    acucaresAdicionados: 0,
    proteinas: 0.5,
    gordurasTotais: 0.5,
    gordurasSaturadas: 0.1,
    gordurasTrans: 0.1,
    fibrasAlimentares: 0.5,
    sodio: 5,
} as const satisfies Record<Constituinte, number>;

type Fracao = { numerador: bigint; denominador: bigint };
const inteiro = (valor: number) => BigInt(valor);
const potencia10 = (expoente: number) => BigInt(10) ** BigInt(expoente);

function decimal(valor: number): Fracao | null {
    if (!Number.isFinite(valor) || valor < 0) return null;
    const [mantissa, expoente = "0"] = String(valor).split("e");
    const [parteInteira, parteDecimal = ""] = mantissa.split(".");
    const casas = parteDecimal.length - Number(expoente);
    const coeficiente = BigInt(parteInteira + parteDecimal);
    return casas >= 0
        ? { numerador: coeficiente, denominador: potencia10(casas) }
        : { numerador: coeficiente * potencia10(-casas), denominador: BigInt(1) };
}

function comparar(a: Fracao, b: Fracao): bigint {
    return a.numerador * b.denominador - b.numerador * a.denominador;
}

// Compara a composição bruta por 100 g/ml sem usar a declaração arredondada.
export function atingeLimitePor100(valor: number, porcao: number, limite: number): boolean | null {
    const v = decimal(valor);
    const p = decimal(porcao);
    const l = decimal(limite);
    if (!v || !p || !l || p.numerador === BigInt(0)) return null;
    return comparar({ numerador: v.numerador * inteiro(100) * p.denominador, denominador: v.denominador * p.numerador }, l) >= BigInt(0);
}

function arredondar(valor: Fracao, casas: number): bigint {
    const escalado = valor.numerador * potencia10(casas);
    const quociente = escalado / valor.denominador;
    const resto = escalado % valor.denominador;
    return quociente + (resto * BigInt(2) >= valor.denominador ? BigInt(1) : BigInt(0));
}

function unidade(nutriente: Constituinte): Unidade {
    if (nutriente === "valorEnergetico") return "kcal";
    if (nutriente === "sodio") return "mg";
    return "g";
}

function declarar(valor: Fracao, tipo: Unidade): { texto: string; valor: Fracao } {
    const menorQueUm = valor.numerador < valor.denominador;
    const casas = tipo === "kcal" || valor.numerador >= valor.denominador * inteiro(10)
        ? 0
        : tipo === "mg" && menorQueUm ? 2 : 1;
    const coeficiente = arredondar(valor, casas);
    const divisor = potencia10(casas);
    const parteInteira = String(coeficiente / divisor);
    const decimais = String(coeficiente % divisor).padStart(casas, "0").replace(/0+$/, "");
    const decimalObrigatorio = menorQueUm && casas > 0 && coeficiente > BigInt(0);
    const texto = decimais || decimalObrigatorio
        ? parteInteira + "," + (decimais || "0")
        : parteInteira;
    return { texto, valor: { numerador: coeficiente, denominador: divisor } };
}

export function formatarValor(valor: number, tipo: Unidade = "g"): string {
    const fracao = decimal(valor);
    return fracao ? declarar(fracao, tipo).texto : "—";
}

function vdDeclarado(valor: Fracao, nutriente: string): string {
    if (!Object.hasOwn(VALORES_DIARIOS, nutriente)) return "";
    const base = VALORES_DIARIOS[nutriente as NutrienteKey];
    return arredondar({
        numerador: valor.numerador * inteiro(100),
        denominador: valor.denominador * inteiro(base),
    }, 0).toString();
}

// Recebe a quantidade já declarada por porção (art. 12 da RDC 429).
export function calcularVD(valor: number, nutriente: string): string {
    const fracao = decimal(valor);
    return fracao ? vdDeclarado(fracao, nutriente) : "";
}

export interface DeclaracaoNutriente {
    por100: string;
    porcao: string;
    vd: string;
    naoSignificativo: boolean;
}

export function calcularDeclaracoes(data: Pick<NutriFormData, Constituinte | "porcaoQtd">, multiplicadorPorcao = 1): Record<Constituinte, DeclaracaoNutriente> {
    const chaves = Object.keys(LIMITES_NAO_SIGNIFICATIVOS) as Constituinte[];
    const porcao = decimal(data.porcaoQtd);
    const escala = decimal(multiplicadorPorcao);
    const brutos = new Map<Constituinte, { porcao: Fracao; por100: Fracao }>();
    for (const chave of chaves) {
        const valor = decimal(data[chave]);
        if (!valor || !porcao || porcao.numerador === BigInt(0) || !escala || escala.numerador === BigInt(0)) continue;
        brutos.set(chave, {
            porcao: {
                numerador: valor.numerador * escala.numerador,
                denominador: valor.denominador * escala.denominador,
            },
            por100: {
                numerador: valor.numerador * inteiro(100) * porcao.denominador,
                denominador: valor.denominador * porcao.numerador,
            },
        });
    }

    function dentroDoLimite(chave: Constituinte): boolean {
        const bruto = brutos.get(chave);
        const limite = decimal(LIMITES_NAO_SIGNIFICATIVOS[chave])!;
        return !!bruto && comparar(bruto.porcao, limite) <= BigInt(0)
            && comparar(bruto.por100, limite) <= BigInt(0);
    }

    // O editor atual declara apenas os dez constituintes obrigatórios.
    // Subgrupos de açúcar/gordura precisam satisfazer as condições antes dos grupos.
    const semAdicionados = dentroDoLimite("acucaresAdicionados");
    const totaisNaoSignificativos = semAdicionados && dentroDoLimite("acucaresTotais");
    const saturadasNaoSignificativas = dentroDoLimite("gordurasSaturadas");
    const transNaoSignificativas = dentroDoLimite("gordurasTrans");

    function naoSignificativo(chave: Constituinte): boolean {
        switch (chave) {
            // Zero informado é declaradamente zero; alegações do Anexo XX
            // exigem dados adicionais e não são inferidas aqui.
            case "acucaresAdicionados": return false;
            case "acucaresTotais": return totaisNaoSignificativos;
            case "carboidratos": return totaisNaoSignificativos && dentroDoLimite(chave);
            case "gordurasTotais": return saturadasNaoSignificativas && transNaoSignificativas && dentroDoLimite(chave);
            default: return dentroDoLimite(chave);
        }
    }

    return Object.fromEntries(chaves.map((chave) => {
        const bruto = brutos.get(chave);
        if (!bruto) return [chave, { por100: "—", porcao: "—", vd: "", naoSignificativo: false }];
        const zero = naoSignificativo(chave);
        if (zero) return [chave, {
            por100: "0", porcao: "0", vd: chave === "acucaresTotais" ? "" : "0", naoSignificativo: true,
        }];
        const por100Declarado = declarar(bruto.por100, unidade(chave));
        const porcaoDeclarada = declarar(bruto.porcao, unidade(chave));
        return [chave, {
            por100: por100Declarado.texto,
            porcao: porcaoDeclarada.texto,
            vd: vdDeclarado(porcaoDeclarada.valor, chave),
            naoSignificativo: false,
        }];
    })) as Record<Constituinte, DeclaracaoNutriente>;
}
