import { describe, expect, it } from "vitest";
import { parsePrintDimension, rasterSize, resolvePrintGeometry } from "./print-geometry";

describe("Geometria física de exportação", () => {
    it("converte CSS px a milímetros sem ampliar a arte", () => {
        const geometry = resolvePrintGeometry({ width: 96, height: 192 }, null);
        expect(geometry.art.widthMm).toBeCloseTo(25.4, 8);
        expect(geometry.art.heightMm).toBeCloseTo(50.8, 8);
        expect(geometry.page).toEqual({ widthMm: 25.4, heightMm: 50.8 });
        expect(geometry.offsetX).toBeCloseTo(0);
        expect(geometry.offsetY).toBeCloseTo(0);
    });

    it("centra a arte sem alterar escala em uma página maior", () => {
        const geometry = resolvePrintGeometry({ width: 96, height: 192 }, { widthMm: 50.8, heightMm: 76.2 });
        expect(geometry.page).toEqual({ widthMm: 50.8, heightMm: 76.2 });
        expect(geometry.offsetX).toBeCloseTo(48);
        expect(geometry.offsetY).toBeCloseTo(48);
        expect(geometry.art.widthMm).toBeCloseTo(25.4);
    });

    it("arredonda para cima o tamanho automático e rejeita páginas menores ou inválidas", () => {
        const geometry = resolvePrintGeometry({ width: 100, height: 50 }, null);
        expect(geometry.page).toEqual({ widthMm: 26.46, heightMm: 13.23 });
        for (const page of [{ widthMm: 26.45, heightMm: 20 }, { widthMm: 30, heightMm: 13.22 }, { widthMm: 0, heightMm: 20 }, { widthMm: Infinity, heightMm: 20 }]) {
            expect(() => resolvePrintGeometry({ width: 100, height: 50 }, page)).toThrow();
        }
        expect(() => resolvePrintGeometry({ width: 0, height: 0 }, null)).toThrow();
    });

    it.each([150, 300, 600] as const)("gera pixels conforme %i DPI", dpi => {
        expect(rasterSize({ widthMm: 25.4, heightMm: 50.8 }, dpi)).toEqual({ width: dpi, height: dpi * 2 });
        expect(rasterSize({ widthMm: 80, heightMm: 100 }, dpi)).toEqual({ width: Math.round(80 / 25.4 * dpi), height: Math.round(100 / 25.4 * dpi) });
    });

    it("limita imagens grandes sem impedir a geometria vetorial", () => {
        const geometry = resolvePrintGeometry({ width: 96, height: 96 }, { widthMm: 500, heightMm: 500 });
        expect(geometry.page.widthMm).toBe(500);
        expect(() => rasterSize(geometry.page, 600)).toThrow(/limite de processamento/);
        expect(rasterSize(geometry.page, 150).width).toBe(2953);
    });

    it("aceita vírgula decimal e rejeita números ambíguos e não finitos", () => {
        expect(parsePrintDimension(" 80,25 ")).toBe(80.25);
        expect(parsePrintDimension("80.25")).toBe(80.25);
        for (const value of ["", "-1", "0", "1e2", "NaN", "Infinity", "1,2,3", "5081"]) expect(parsePrintDimension(value)).toBeNull();
    });
});
