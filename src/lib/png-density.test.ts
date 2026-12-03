import { describe, expect, it } from "vitest";
import { setPngDensity } from "./png-density";

const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n1sAAAAASUVORK5CYII=", "base64");

describe("Metadados físicos PNG", () => {
    it.each([[150, 5906, 0x679fd252], [300, 11811, 0x78a53f76], [600, 23622, 0x14944341]])("registra %i DPI com unidade e CRC corretos", (dpi, ppm, crc) => {
        const buffer = Buffer.from(setPngDensity(image, dpi));
        expect(buffer.subarray(0, 33)).toEqual(image.subarray(0, 33));
        expect(buffer.readUInt32BE(33)).toBe(9);
        expect(buffer.toString("ascii", 37, 41)).toBe("pHYs");
        expect(buffer.readUInt32BE(41)).toBe(ppm);
        expect(buffer.readUInt32BE(45)).toBe(ppm);
        expect(buffer[49]).toBe(1);
        expect(buffer.readUInt32BE(50)).toBe(crc);
        expect(buffer.subarray(54)).toEqual(image.subarray(33));
        const replacement = Buffer.from(setPngDensity(buffer, 300));
        expect(replacement.length).toBe(buffer.length);
        expect(replacement.readUInt32BE(41)).toBe(11811);
        expect(replacement.readUInt32BE(50)).toBe(0x78a53f76);
        expect(replacement.subarray(54)).toEqual(image.subarray(33));
    });

    it("rejeita arquivos truncados, assinatura inválida e DPI impossível", () => {
        expect(() => setPngDensity(image.subarray(0, image.length - 1), 300)).toThrow();
        expect(() => setPngDensity(new Uint8Array(8), 300)).toThrow();
        expect(() => setPngDensity(image, 0)).toThrow();
    });
});
