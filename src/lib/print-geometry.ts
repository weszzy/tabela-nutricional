export const MM_PER_CSS_PX = 25.4 / 96;
export const PRINT_DENSITIES = [150, 300, 600] as const;
export type PrintDpi = typeof PRINT_DENSITIES[number];
export type PrintSize = { widthMm: number; heightMm: number };
export type CssSize = { width: number; height: number };
export type PrintSettings = { page: PrintSize | null; dpi: PrintDpi };
export type PrintGeometry = {
    art: PrintSize;
    page: PrintSize;
    offsetX: number;
    offsetY: number;
};

export const DEFAULT_PRINT_SETTINGS: PrintSettings = { page: null, dpi: 300 };
// PDF's maximum page dimension is 14,400 PostScript points.
const MAX_PRINT_MM = 5080;
const MAX_RASTER_PIXELS = 32_000_000;
const MAX_RASTER_SIDE = 8192;

export function parsePrintDimension(value: string): number | null {
    if (!/^\d+(?:[.,]\d+)?$/.test(value.trim())) return null;
    const number = Number(value.replace(",", "."));
    return Number.isFinite(number) && number > 0 && number <= MAX_PRINT_MM ? number : null;
}

export function measureLabel(element: HTMLElement): CssSize {
    const { width, height } = element.getBoundingClientRect();
    return { width, height };
}

export function resolvePrintGeometry(css: CssSize, requested: PrintSize | null): PrintGeometry {
    const art = { widthMm: css.width * MM_PER_CSS_PX, heightMm: css.height * MM_PER_CSS_PX };
    const valid = (size: PrintSize) => [size.widthMm, size.heightMm].every(value => Number.isFinite(value) && value > 0 && value <= MAX_PRINT_MM);
    if (!valid(art)) throw new Error("A tabela não possui dimensões físicas válidas para exportação.");
    const page = requested ?? { widthMm: Math.ceil(art.widthMm * 100) / 100, heightMm: Math.ceil(art.heightMm * 100) / 100 };
    if (!valid(page)) throw new Error("Informe largura e altura válidas em milímetros (até 5.080 mm).");
    if (page.widthMm < art.widthMm || page.heightMm < art.heightMm) {
        throw new Error("A página é menor que a arte. Aumente as dimensões ou selecione outro modelo para preservar a tipografia.");
    }
    return {
        art, page,
        offsetX: (page.widthMm - art.widthMm) / 2 / MM_PER_CSS_PX,
        offsetY: (page.heightMm - art.heightMm) / 2 / MM_PER_CSS_PX,
    };
}

export function rasterSize(page: PrintSize, dpi: PrintDpi): CssSize {
    if (!PRINT_DENSITIES.includes(dpi)) throw new Error("Selecione uma resolução válida.");
    const width = Math.round(page.widthMm / 25.4 * dpi);
    const height = Math.round(page.heightMm / 25.4 * dpi);
    if (![width, height].every(value => Number.isFinite(value) && value > 0 && value <= MAX_RASTER_SIDE) || width * height > MAX_RASTER_PIXELS) {
        throw new Error("A imagem excede o limite de processamento do navegador. Reduza a resolução ou exporte SVG.");
    }
    return { width, height };
}
