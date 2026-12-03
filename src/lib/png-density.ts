const signature = [137, 80, 78, 71, 13, 10, 26, 10];

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (const byte of bytes) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function physicalChunk(dpi: number): Uint8Array<ArrayBuffer> {
    const chunk = new Uint8Array(21);
    const view = new DataView(chunk.buffer);
    view.setUint32(0, 9);
    chunk.set([112, 72, 89, 115], 4); // pHYs
    const pixelsPerMeter = Math.round(dpi / 0.0254);
    view.setUint32(8, pixelsPerMeter);
    view.setUint32(12, pixelsPerMeter);
    chunk[16] = 1;
    view.setUint32(17, crc32(chunk.subarray(4, 17)));
    return chunk;
}

// Canvas encoders typically write 96 dpi. Replace that metadata with the actual
// pixel density used to rasterize the physical page, preserving all image data.
export function setPngDensity(source: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> {
    if (!signature.every((byte, index) => source[index] === byte) || !Number.isFinite(dpi) || dpi <= 0 || dpi / 0.0254 > 0xffffffff) {
        throw new Error("Imagem PNG ou resolução inválida.");
    }
    const view = new DataView(source.buffer, source.byteOffset, source.byteLength);
    const pieces: Uint8Array[] = [source.subarray(0, 8)];
    let offset = 8;
    let sawHeader = false;
    let sawEnd = false;
    while (offset + 12 <= source.length) {
        const length = view.getUint32(offset);
        const end = offset + 12 + length;
        if (end > source.length) throw new Error("Arquivo PNG truncado.");
        const type = String.fromCharCode(...source.subarray(offset + 4, offset + 8));
        if (!sawHeader && (type !== "IHDR" || length !== 13)) throw new Error("Cabeçalho PNG inválido.");
        if (type !== "pHYs") pieces.push(source.subarray(offset, end));
        if (type === "IHDR") {
            if (sawHeader) throw new Error("Cabeçalho PNG duplicado.");
            sawHeader = true;
            pieces.push(physicalChunk(dpi));
        }
        offset = end;
        if (type === "IEND") {
            sawEnd = length === 0;
            break;
        }
    }
    if (!sawHeader || !sawEnd || offset !== source.length) throw new Error("Estrutura PNG inválida.");
    const output = new Uint8Array(pieces.reduce((sum, piece) => sum + piece.length, 0));
    let position = 0;
    for (const piece of pieces) {
        output.set(piece, position);
        position += piece.length;
    }
    return output;
}
