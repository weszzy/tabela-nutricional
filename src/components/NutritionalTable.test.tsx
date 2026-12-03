import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NutritionalTable } from './NutritionalTable';
import type { NutriFormData } from '@/lib/schema';

const data: NutriFormData = {
    porcaoQtd: 25, porcaoUnidade: 'g', medidaCaseira: '1 unidade', porcoesPorEmbalagem: 4,
    valorEnergetico: 2049.5, carboidratos: 1, acucaresTotais: 0.04, acucaresAdicionados: 0.04,
    proteinas: 0.125, gordurasTotais: 0.5, gordurasSaturadas: 0.1, gordurasTrans: 0.24,
    fibrasAlimentares: 0, sodio: 2.6,
};

describe('NutritionalTable: declaração única para todos os modelos', () => {
    it.each(['vertical', 'horizontal', 'verticalBroken', 'horizontalBroken'] as const)('exibe valores e %%VD no modelo %s', (layout) => {
        const markup = renderToStaticMarkup(<NutritionalTable data={data} layout={layout} />);
        expect(markup).toMatch(/Gorduras trans \(g\)<\/th><td[^>]*>1,0<\/td><td[^>]*>0,2<\/td><td[^>]*>10<\/td>/);
        expect(markup).toMatch(/Proteínas \(g\)<\/th><td[^>]*>0<\/td><td[^>]*>0<\/td><td[^>]*>0<\/td>/);
        expect(markup).toMatch(/Valor energético \(kcal\)<\/th><td[^>]*>8198<\/td><td[^>]*>2050<\/td><td[^>]*>103<\/td>/);
        expect(markup).toMatch(/Açúcares totais \(g\)<\/th><td[^>]*>0,2<\/td><td[^>]*>0<\/td><td[^>]*><\/td>/);
        expect(markup.match(/scope="row"/g)).toHaveLength(10);
        expect(markup.match(/<table /g)).toHaveLength(layout.endsWith('Broken') ? 2 : 1);
    });

    it('usa os mesmos resultados no modelo linear', () => {
        const markup = renderToStaticMarkup(<NutritionalTable data={data} layout="linear" />);
        expect(markup).toContain('Gorduras trans 1,0 g (<strong>0,2 g</strong>, 10%)');
        expect(markup).toContain('Proteínas 0 g (<strong>0 g</strong>, 0%)');
        expect(markup).toContain('Valor energético 8198 kcal (<strong>2050 kcal</strong>, 103%)');
        expect(markup).toContain('Açúcares totais 0,2 g (<strong>0 g</strong>)');
        expect(markup).toContain('Sódio 10 mg (<strong>2,6 mg</strong>, 0%)');
    });
});
