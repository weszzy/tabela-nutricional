import { describe, it, expect } from 'vitest';
import { formatarValor, calcularVD, calcularDeclaracoes } from './calculations';
import type { NutriFormData } from './schema';

const dados = (overrides: Partial<NutriFormData> = {}): NutriFormData => ({
    porcaoQtd: 100, porcaoUnidade: 'g', medidaCaseira: '1 unidade', porcoesPorEmbalagem: 1,
    valorEnergetico: 0, carboidratos: 0, acucaresTotais: 0, acucaresAdicionados: 0,
    proteinas: 0, gordurasTotais: 0, gordurasSaturadas: 0, gordurasTrans: 0,
    fibrasAlimentares: 0, sodio: 0, ...overrides,
});

describe('Anexo III: arredondamento por unidade e faixa', () => {
    it.each([
        [0, 'g', '0'], [0.049, 'g', '0'], [0.05, 'g', '0,1'],
        [0.949, 'g', '0,9'], [0.95, 'g', '1,0'], [1, 'g', '1'],
        [1.04, 'g', '1'], [1.05, 'g', '1,1'], [9.94, 'g', '9,9'],
        [9.95, 'g', '10'], [10, 'g', '10'], [10.49, 'g', '10'],
        [10.5, 'g', '11'], [10.55, 'g', '11'], [99.5, 'g', '100'],
        [0.0049, 'mg', '0'], [0.005, 'mg', '0,01'], [0.1, 'mg', '0,1'],
        [0.994, 'mg', '0,99'], [0.995, 'mg', '1,0'],
        [0.49, 'kcal', '0'], [0.5, 'kcal', '1'], [5.5, 'kcal', '6'],
        [10.5, 'kcal', '11'], [1e-7, 'g', '0'],
    ] as const)('%s %s => %s', (valor, unidade, esperado) => {
        expect(formatarValor(valor, unidade)).toBe(esperado);
    });
    it.each([-1, NaN, Infinity])('não declara entrada inválida %s', (valor) => {
        expect(formatarValor(valor)).toBe('—');
    });
});

describe('Anexo IV: não significância por 100 e por porção', () => {
    it.each([
        ['valorEnergetico', 4, 0.01], ['carboidratos', 0.5, 0.01],
        ['acucaresTotais', 0.5, 0.01], ['proteinas', 0.5, 0.01],
        ['gordurasTotais', 0.5, 0.01], ['gordurasSaturadas', 0.1, 0.01],
        ['gordurasTrans', 0.1, 0.01], ['fibrasAlimentares', 0.5, 0.01],
        ['sodio', 5, 0.01],
    ] as const)('limites inferior, igual e superior de %s', (chave, limite, delta) => {
        for (const valor of [limite - delta, limite]) {
            const resultado = calcularDeclaracoes(dados({ [chave]: valor }))[chave];
            expect(resultado).toMatchObject({ por100: '0', porcao: '0', naoSignificativo: true });
            expect(resultado.vd).toBe(chave === 'acucaresTotais' ? '' : '0');
        }
        expect(calcularDeclaracoes(dados({ [chave]: limite + delta }))[chave].naoSignificativo).toBe(false);
    });

    it('exige que o limiar seja atendido nas duas bases, inclusive na porção maior', () => {
        expect(calcularDeclaracoes(dados({ porcaoQtd: 25, proteinas: 0.5 })).proteinas)
            .toMatchObject({ por100: '2', porcao: '0,5', vd: '1', naoSignificativo: false });
        expect(calcularDeclaracoes(dados({ porcaoQtd: 200, proteinas: 0.6 })).proteinas)
            .toMatchObject({ por100: '0,3', porcao: '0,6', naoSignificativo: false });
        expect(calcularDeclaracoes(dados({ porcaoQtd: 25, proteinas: 0.125 })).proteinas.naoSignificativo).toBe(true);
    });
    it('não zera o grupo quando o subgrupo não atende ao critério', () => {
        const resultado = calcularDeclaracoes(dados({
            carboidratos: 0.5, acucaresTotais: 0.4, acucaresAdicionados: 0.04,
            gordurasTotais: 0.5, gordurasSaturadas: 0.11, gordurasTrans: 0.1,
        }));
        expect(resultado.carboidratos).toMatchObject({ porcao: '0,5', naoSignificativo: false });
        expect(resultado.acucaresTotais).toMatchObject({ porcao: '0,4', naoSignificativo: false });
        expect(resultado.acucaresAdicionados).toMatchObject({ porcao: '0', naoSignificativo: false });
        expect(resultado.gordurasTotais).toMatchObject({ porcao: '0,5', naoSignificativo: false });
        expect(resultado.gordurasTrans).toMatchObject({ porcao: '0', naoSignificativo: true });
    });
    it('reproduz o exemplo 86 da Anvisa (4ª edição, p. 69)', () => {
        const resultado = calcularDeclaracoes(dados({ porcaoQtd: 20, acucaresTotais: 0.04, acucaresAdicionados: 0.04 }));
        expect(resultado.acucaresTotais).toEqual({ por100: '0,2', porcao: '0', vd: '', naoSignificativo: false });
        expect(resultado.acucaresAdicionados).toEqual({ por100: '0,2', porcao: '0', vd: '0', naoSignificativo: false });
    });
    it('preserva o valor bruto ao mudar a base, sem arredondamento intermediário', () => {
        const resultado = calcularDeclaracoes(dados({ porcaoQtd: 25, proteinas: 2.55, sodio: 2.6 }));
        expect(resultado.proteinas).toMatchObject({ por100: '10', porcao: '2,6', vd: '5' });
        expect(resultado.sodio).toMatchObject({ por100: '10', porcao: '2,6', vd: '0' });
        expect(calcularDeclaracoes(dados({ porcaoQtd: 50, proteinas: 5.1 })).proteinas.por100).toBe(resultado.proteinas.por100);
    });
    it('calcula %VD da porção arredondada, sem reaplicar a regra ao valor bruto', () => {
        const resultado = calcularDeclaracoes(dados({ porcaoQtd: 25, gordurasTrans: 0.24, valorEnergetico: 2049.5 }));
        expect(resultado.gordurasTrans).toMatchObject({ por100: '1,0', porcao: '0,2', vd: '10' });
        expect(resultado.valorEnergetico).toMatchObject({ porcao: '2050', vd: '103' });
        expect(calcularDeclaracoes(dados({ porcaoQtd: 25, gordurasTrans: 0.05 })).gordurasTrans.vd).toBe('5');
    });
    it('não produz valor nem %VD de nutrientes inválidos ou porção inválida', () => {
        const resultado = calcularDeclaracoes(dados({ proteinas: -1 }));
        expect(resultado.proteinas).toMatchObject({ por100: '—', porcao: '—', vd: '' });
        expect(calcularDeclaracoes(dados({ porcaoQtd: 0 })).proteinas.por100).toBe('—');
    });
});


describe('calcularVD', () => {
    it.each([
        ["valorEnergetico", 2000], ["carboidratos", 300], ["acucaresAdicionados", 50],
        ["proteinas", 50], ["gordurasTotais", 65], ["gordurasSaturadas", 20],
        ["gordurasTrans", 2], ["fibrasAlimentares", 25], ["sodio", 2000],
    ] as const)("Anexo II: %s corresponde a 100%% na quantidade de referência", (nutriente, valor) => {
        expect(calcularVD(valor, nutriente)).toBe("100");
    });

    it('deve calcular percentual para gorduras trans', () => {
        expect(calcularVD(0.2, "gordurasTrans")).toBe("10");
        expect(calcularVD(0, "gordurasTrans")).toBe("0");
    });

    it('deve retornar string vazia para açúcares totais', () => {
        expect(calcularVD(10, "acucaresTotais")).toBe("");
        expect(calcularVD(0, "acucaresTotais")).toBe("");
    });

    it('deve calcular percentual corretamente para valor energético', () => {
        expect(calcularVD(2000, "valorEnergetico")).toBe("100");
        expect(calcularVD(1000, "valorEnergetico")).toBe("50");
        expect(calcularVD(500, "valorEnergetico")).toBe("25");
    });

    it('deve calcular percentual corretamente para carboidratos', () => {
        expect(calcularVD(300, "carboidratos")).toBe("100");
        expect(calcularVD(150, "carboidratos")).toBe("50");
        expect(calcularVD(75, "carboidratos")).toBe("25");
    });

    it('deve calcular percentual corretamente para proteínas', () => {
        expect(calcularVD(50, "proteinas")).toBe("100");
        expect(calcularVD(10, "proteinas")).toBe("20");
    });

    it('deve calcular percentual corretamente para gorduras totais', () => {
        expect(calcularVD(65, "gordurasTotais")).toBe("100");
        expect(calcularVD(13, "gordurasTotais")).toBe("20");
    });

    it('deve calcular percentual corretamente para sódio', () => {
        expect(calcularVD(2000, "sodio")).toBe("100");
        expect(calcularVD(1000, "sodio")).toBe("50");
    });

    it('deve arredondar percentual para inteiro', () => {
        expect(calcularVD(2050, "valorEnergetico")).toBe("103");
        expect(calcularVD(1999, "valorEnergetico")).toBe("100");
        expect(calcularVD(2001, "valorEnergetico")).toBe("100");
    });

    it('deve retornar string vazia para nutriente desconhecido', () => {
        expect(calcularVD(100, "nutrienteInvalido")).toBe("");
    });

    it('deve lidar com valores zero', () => {
        expect(calcularVD(0, "valorEnergetico")).toBe("0");
        expect(calcularVD(0, "carboidratos")).toBe("0");
    });
});
