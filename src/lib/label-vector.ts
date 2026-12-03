import { MM_PER_CSS_PX, type PrintGeometry } from "./print-geometry";

const NS = "http://www.w3.org/2000/svg";
const XML_NS = "http://www.w3.org/XML/1998/namespace";
const number = (value: number) => String(Math.round(value * 10000) / 10000);

function svgElement<K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string | number>) {
    const element = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, typeof value === "number" ? number(value) : value);
    return element;
}

function rect(parent: SVGElement, x: number, y: number, width: number, height: number, fill = "#000") {
    if (width > 0 && height > 0) parent.append(svgElement("rect", { x, y, width, height, fill }));
}

function appendBorders(group: SVGGElement, root: HTMLElement, bounds: DOMRect) {
    for (const element of [root, ...root.querySelectorAll<HTMLElement>("*")]) {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        if (!box.width || !box.height || style.visibility === "hidden" || style.display === "none") continue;
        const collapsed = /^(TR|TH|TD)$/.test(element.tagName) && element.closest("table") !== null;
        const x = box.left - bounds.left;
        const y = box.top - bounds.top;
        const width = box.width;
        const height = box.height;
        const border = (size: string, kind: string) => kind === "none" || kind === "hidden" ? 0 : parseFloat(size) || 0;
        const top = border(style.borderTopWidth, style.borderTopStyle);
        const bottom = border(style.borderBottomWidth, style.borderBottomStyle);
        const left = border(style.borderLeftWidth, style.borderLeftStyle);
        const right = border(style.borderRightWidth, style.borderRightStyle);
        // Collapsed table borders are centered on the measured grid line.
        rect(group, x, y - (collapsed ? top / 2 : 0), width, top);
        rect(group, x, y + height - (collapsed ? bottom / 2 : bottom), width, bottom);
        rect(group, x - (collapsed ? left / 2 : 0), y, left, height);
        rect(group, x + width - (collapsed ? right / 2 : right), y, right, height);
    }
}

type TextRun = { text: string; left: number; right: number; top: number; bottom: number };

function textRuns(node: Text): TextRun[] {
    const value = node.data;
    const range = document.createRange();
    const runs: TextRun[] = [];
    const segmenter = new Intl.Segmenter("pt-BR", { granularity: "grapheme" });
    for (const segment of segmenter.segment(value)) {
        range.setStart(node, segment.index);
        range.setEnd(node, segment.index + segment.segment.length);
        const box = range.getBoundingClientRect();
        if (box.width <= 0 || box.height <= 0) continue;
        const text = /^\s+$/u.test(segment.segment) ? " " : segment.segment;
        const current = runs.at(-1);
        if (current && Math.abs(current.top - box.top) < 0.1 && Math.abs(current.bottom - box.bottom) < 0.1) {
            current.text += text;
            current.left = Math.min(current.left, box.left);
            current.right = Math.max(current.right, box.right);
        } else {
            runs.push({ text, left: box.left, right: box.right, top: box.top, bottom: box.bottom });
        }
    }
    return runs;
}

function appendText(group: SVGGElement, root: HTMLElement, bounds: DOMRect) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("O navegador não disponibiliza medição tipográfica.");
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        if (!node.parentElement || !node.data.trim()) continue;
        const style = getComputedStyle(node.parentElement);
        if (style.visibility === "hidden" || style.display === "none") continue;
        context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const metrics = context.measureText("Hg");
        const ascent = metrics.fontBoundingBoxAscent ?? parseFloat(style.fontSize) * 0.8;
        const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * 0.2;
        for (const run of textRuns(node)) {
            if (!run.text.trim()) continue;
            const text = svgElement("text", {
                x: run.left - bounds.left, y: (run.top + run.bottom + ascent - descent) / 2 - bounds.top,
                "font-family": style.fontFamily, "font-size": style.fontSize,
                "font-weight": style.fontWeight, "font-style": style.fontStyle,
                textLength: run.right - run.left, lengthAdjust: "spacingAndGlyphs", fill: "#000",
            });
            text.setAttributeNS(XML_NS, "xml:space", "preserve");
            text.textContent = run.text;
            group.append(text);
        }
    }
}

// Capture the actual rendered table at its CSS physical scale. Output only
// native SVG geometry and text; no HTML, active content, or external resources.
export function captureLabelSvg(root: HTMLElement, geometry: PrintGeometry): string {
    const bounds = root.getBoundingClientRect();
    const width = geometry.page.widthMm / MM_PER_CSS_PX;
    const height = geometry.page.heightMm / MM_PER_CSS_PX;
    const svg = svgElement("svg", {
        width: `${geometry.page.widthMm}mm`, height: `${geometry.page.heightMm}mm`,
        viewBox: `0 0 ${number(width)} ${number(height)}`,
        role: "img", "aria-label": "Informação nutricional",
    });
    rect(svg, 0, 0, width, height, "#fff");
    const group = svgElement("g", { transform: `translate(${number(geometry.offsetX)} ${number(geometry.offsetY)})` });
    appendBorders(group, root, bounds);
    appendText(group, root, bounds);
    svg.append(group);
    const serialized = new XMLSerializer().serializeToString(svg);
    if (new DOMParser().parseFromString(serialized, "image/svg+xml").querySelector("parsererror")) {
        throw new Error("Há caracteres incompatíveis com a exportação SVG.");
    }
    return serialized;
}
