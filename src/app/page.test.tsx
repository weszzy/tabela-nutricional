// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./page";

const mocks = vi.hoisted(() => ({
    png: vi.fn(),
    pdf: vi.fn(),
    svg: vi.fn(),
}));
vi.mock("@/hooks/useExport", () => ({
    useExport: () => ({ exportPNG: mocks.png, exportPDF: mocks.pdf, exportSVG: mocks.svg, isExporting: false }),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(() => {
    cleanup();
    vi.resetAllMocks();
});

function fill() {
    const values = {
        "Quantidade": "100",
        "Porções/Emb.": "1",
        "Medida Caseira (Texto)": "1 fatia",
        "Valor Energético (kcal)": "100",
        "Carboidratos (g)": "20",
        "Açúcares Totais (g)": "5",
        "Açúcares Adic. (g)": "0",
        "Fibras Alimentares (g)": "1",
        "Proteínas (g)": "2,5",
        "Gorduras Totais (g)": "1",
        "Gorduras Saturadas (g)": "0",
        "Gorduras Trans (g)": "0",
        "Sódio (mg)": "0",
    };
    for (const [label, value] of Object.entries(values)) {
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
}

const pngButton = () => screen.getByRole("button", { name: "Baixar PNG" }) as HTMLButtonElement;
const pdfButton = () => screen.getByRole("button", { name: "Baixar PDF" }) as HTMLButtonElement;
const svgButton = () => screen.getByRole("button", { name: /^Baixar SVG$/ }) as HTMLButtonElement;
const table = () => document.getElementById("tabela-export");

describe("Editor e exportação", () => {
    it("adiciona, edita e remove alimentos distintos antes de exportar o modelo agregado", async () => {
        render(<Home />);
        fill();
        fireEvent.click(screen.getByRole("checkbox", { name: /alimentos distintos que não exigem consumo conjunto/ }));
        const name = screen.getByLabelText("Nome do alimento");
        const add = screen.getByRole("button", { name: "Adicionar alimento à tabela" });
        fireEvent.change(name, { target: { value: "Biscoito" } });
        fireEvent.click(add);
        expect(svgButton().disabled).toBe(true);
        fireEvent.change(name, { target: { value: "Bebida" } });
        fireEvent.change(screen.getByLabelText("Valor Energético (kcal)"), { target: { value: "200" } });
        fireEvent.click(add);
        await waitFor(() => expect(svgButton().disabled).toBe(false));
        expect(table()?.getAttribute("data-layout")).toBe("aggregate");
        expect(table()?.textContent).toContain("Biscoito");
        expect(table()?.textContent).toContain("Bebida");
        fireEvent.click(screen.getByRole("button", { name: "Editar Biscoito" }));
        expect(svgButton().disabled).toBe(true);
        expect((screen.getByLabelText("Valor Energético (kcal)") as HTMLInputElement).value).toBe("100");
        fireEvent.change(name, { target: { value: "Biscoito integral" } });
        fireEvent.click(screen.getByRole("button", { name: "Salvar alterações do alimento" }));
        await waitFor(() => expect(svgButton().disabled).toBe(false));
        expect(table()?.textContent).toContain("Biscoito integral");
        fireEvent.click(svgButton());
        await waitFor(() => expect(mocks.svg).toHaveBeenCalledWith("tabela-export", "tabela-agregada.svg", { page: null, dpi: 300 }));
        await waitFor(() => expect(svgButton().disabled).toBe(false));
        fireEvent.click(screen.getByRole("button", { name: "Remover Bebida" }));
        expect(svgButton().disabled).toBe(true);
        expect(table()).toBeNull();
    });

    it("bloqueia ambos os formatos até preencher dados válidos e após invalidar", async () => {
        render(<Home />);
        expect(pngButton().disabled).toBe(true);
        expect(pdfButton().disabled).toBe(true);
        expect(svgButton().disabled).toBe(true);
        fireEvent.click(pngButton());
        fireEvent.click(pdfButton());
        expect(mocks.png).not.toHaveBeenCalled();
        expect(mocks.pdf).not.toHaveBeenCalled();
        expect(table()).toBeNull();
        fill();
        await waitFor(() => expect(pngButton().disabled).toBe(false));
        expect(table()).not.toBeNull();
        const protein = screen.getByLabelText("Proteínas (g)");
        fireEvent.change(protein, { target: { value: "-2" } });
        await waitFor(() => expect(protein.getAttribute("aria-invalid")).toBe("true"));
        expect(table()).toBeNull();
        expect(pngButton().disabled).toBe(true);
        expect(pdfButton().disabled).toBe(true);
        fireEvent.click(pngButton());
        fireEvent.click(pdfButton());
        expect(mocks.png).not.toHaveBeenCalled();
        expect(mocks.pdf).not.toHaveBeenCalled();
        fireEvent.change(protein, { target: { value: "0" } });
        await waitFor(() => expect(pngButton().disabled).toBe(false));
        fireEvent.click(pngButton());
        await waitFor(() => expect(mocks.png).toHaveBeenCalledWith("tabela-export", "tabela-1 fatia.png", { page: null, dpi: 300 }));
        await waitFor(() => expect(pdfButton().disabled).toBe(false));
        fireEvent.click(pdfButton());
        await waitFor(() => expect(mocks.pdf).toHaveBeenCalledWith("tabela-export", "tabela-1 fatia.pdf", { page: null, dpi: 300 }));
        await waitFor(() => expect(pngButton().disabled).toBe(false));
        fireEvent.click(svgButton());
        await waitFor(() => expect(mocks.svg).toHaveBeenCalledWith("tabela-export", "tabela-1 fatia.svg", { page: null, dpi: 300 }));
    });

    it("atualiza erro de relação quando o campo total é corrigido", async () => {
        render(<Home />);
        fill();
        const sugar = screen.getByLabelText("Açúcares Totais (g)");
        const carbs = screen.getByLabelText("Carboidratos (g)");
        fireEvent.change(carbs, { target: { value: "4" } });
        await waitFor(() => expect(sugar.getAttribute("aria-invalid")).toBe("true"));
        expect(pngButton().disabled).toBe(true);
        fireEvent.change(carbs, { target: { value: "20" } });
        await waitFor(() => expect(sugar.getAttribute("aria-invalid")).toBe("false"));
        expect(pngButton().disabled).toBe(false);
    });

    it("revalida açúcares adicionados e gorduras dependentes quando os totais mudam", async () => {
        render(<Home />);
        fill();

        const addedSugar = screen.getByLabelText("Açúcares Adic. (g)");
        const totalSugar = screen.getByLabelText("Açúcares Totais (g)");
        fireEvent.change(addedSugar, { target: { value: "4" } });
        fireEvent.change(totalSugar, { target: { value: "3" } });
        await waitFor(() => expect(addedSugar.getAttribute("aria-invalid")).toBe("true"));
        expect(pngButton().disabled).toBe(true);
        fireEvent.change(totalSugar, { target: { value: "5" } });
        await waitFor(() => expect(addedSugar.getAttribute("aria-invalid")).toBe("false"));

        const saturatedFat = screen.getByLabelText("Gorduras Saturadas (g)");
        const transFat = screen.getByLabelText("Gorduras Trans (g)");
        const totalFat = screen.getByLabelText("Gorduras Totais (g)");
        fireEvent.change(transFat, { target: { value: "2" } });
        await waitFor(() => expect(saturatedFat.getAttribute("aria-invalid")).toBe("true"));
        fireEvent.change(totalFat, { target: { value: "3" } });
        await waitFor(() => expect(saturatedFat.getAttribute("aria-invalid")).toBe("false"));
        expect(pngButton().disabled).toBe(false);
    });

    it("mantém a tabela capturada durante a exportação assíncrona", async () => {
        let release!: () => void;
        mocks.png.mockImplementation(() => new Promise<void>(resolve => { release = resolve; }));
        render(<Home />);
        fill();
        const before = table()?.textContent;
        expect(before).toBeTruthy();
        fireEvent.click(pngButton());
        expect(mocks.png).toHaveBeenCalledTimes(1);
        expect(table()?.textContent).toBe(before);
        const protein = screen.getByLabelText("Proteínas (g)") as HTMLInputElement;
        expect(protein.matches(":disabled")).toBe(true);
        expect((screen.getByRole("tab", { name: /^Horizontal$/ }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.change(protein, { target: { value: "9" } });
        expect(table()?.textContent).toBe(before);
        release();
        await waitFor(() => expect(pngButton().disabled).toBe(false));
        expect(protein.matches(":disabled")).toBe(false);
    });
});
