import { useState } from "react";
import { DEFAULT_PRINT_SETTINGS, measureLabel, rasterSize, resolvePrintGeometry, type PrintSettings, type PrintGeometry, type PrintDpi } from "@/lib/print-geometry";

type ExportFormat = "PNG" | "PDF" | "SVG";

function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function rasterize(svg: string, geometry: PrintGeometry, dpi: PrintDpi) {
    const size = rasterSize(geometry.page, dpi);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    const canvas = document.createElement("canvas");
    try {
        const image = new Image();
        image.src = url;
        await image.decode();
        canvas.width = size.width;
        canvas.height = size.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Não foi possível preparar a imagem.");
        context.drawImage(image, 0, 0, size.width, size.height);
        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(value => value ? resolve(value) : reject(new Error("O navegador não conseguiu codificar a imagem.")), "image/png");
        });
        const { setPngDensity } = await import("@/lib/png-density");
        return setPngDensity(new Uint8Array(await blob.arrayBuffer()), dpi);
    } finally {
        URL.revokeObjectURL(url);
        canvas.width = 1;
        canvas.height = 1;
    }
}

export function useExport() {
    const [isExporting, setIsExporting] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const exportLabel = async (format: ExportFormat, elementId: string, filename: string, settings: PrintSettings) => {
        setIsExporting(true);
        setError(null);
        try {
            await document.fonts.ready;
            const element = document.getElementById(elementId);
            if (!element) throw new Error("Tabela de exportação não encontrada.");
            const geometry = resolvePrintGeometry(measureLabel(element), settings.page);
            const { captureLabelSvg } = await import("@/lib/label-vector");
            const svg = captureLabelSvg(element, geometry);
            if (format === "SVG") {
                downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), filename);
                return;
            }
            const png = await rasterize(svg, geometry, settings.dpi);
            if (format === "PNG") {
                downloadBlob(new Blob([png], { type: "image/png" }), filename);
                return;
            }
            const { default: jsPDF } = await import("jspdf");
            const { widthMm, heightMm } = geometry.page;
            const pdf = new jsPDF({
                orientation: widthMm > heightMm ? "landscape" : "portrait",
                unit: "mm", format: [widthMm, heightMm], compress: true, precision: 5,
            });
            pdf.addImage(png, "PNG", 0, 0, widthMm, heightMm);
            pdf.save(filename);
        } catch (err) {
            const failure = err instanceof Error ? err : new Error("Erro desconhecido ao exportar a tabela.");
            setError(failure);
            throw failure;
        } finally {
            setIsExporting(false);
        }
    };

    const exportPNG = (id: string, filename = "tabela-nutricional.png", settings = DEFAULT_PRINT_SETTINGS) => exportLabel("PNG", id, filename, settings);
    const exportPDF = (id: string, filename = "tabela-nutricional.pdf", settings = DEFAULT_PRINT_SETTINGS) => exportLabel("PDF", id, filename, settings);
    const exportSVG = (id: string, filename = "tabela-nutricional.svg", settings = DEFAULT_PRINT_SETTINGS) => exportLabel("SVG", id, filename, settings);
    return { exportPNG, exportPDF, exportSVG, isExporting, error };
}
