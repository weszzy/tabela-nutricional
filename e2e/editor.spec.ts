import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("bloqueia dados incompletos e inválidos e exporta arquivos válidos", async ({ page }, testInfo) => {
    const errors: string[] = [];
    const downloads: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("download", download => downloads.push(download.suggestedFilename()));
    await page.goto("/");
    const png = page.getByRole("button", { name: "Baixar PNG" });
    const pdf = page.getByRole("button", { name: "Baixar PDF" });
    const table = page.locator("#tabela-export");
    await expect(png).toBeDisabled();
    await expect(pdf).toBeDisabled();
    await expect(table).toHaveCount(0);
    await png.evaluate((button: HTMLButtonElement) => button.click());
    await pdf.evaluate((button: HTMLButtonElement) => button.click());
    expect(downloads).toHaveLength(0);

    const values = {
        "Quantidade": "100",
        "Porções/Emb.": "3,5",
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
        await page.getByLabel(label, { exact: true }).fill(value);
    }
    await expect(table).toBeVisible();
    const protein = page.getByLabel("Proteínas (g)", { exact: true });
    for (const invalid of ["-2", "", "Infinity", "NaN"]) {
        await protein.fill(invalid);
        await expect(protein).toHaveAttribute("aria-invalid", "true");
        await expect(png).toBeDisabled();
        await expect(pdf).toBeDisabled();
        await expect(table).toHaveCount(0);
        await png.evaluate((button: HTMLButtonElement) => button.click());
        await pdf.evaluate((button: HTMLButtonElement) => button.click());
    }
    expect(downloads).toHaveLength(0);

    await protein.fill("0");
    await expect(table).toBeVisible();
    await expect(png).toBeEnabled();
    const [pngDownload] = await Promise.all([page.waitForEvent("download"), png.click()]);
    const pngFile = await readFile(await pngDownload.path());
    expect(pngFile.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    await pngDownload.saveAs(testInfo.outputPath("vertical.png"));
    await expect(pdf).toBeEnabled();
    await expect(table).toContainText("Cerca de 4");
    const linear = page.getByRole("tab", { name: "Linear", exact: true });
    await expect(linear).toBeDisabled();
    for (const [label, key] of [["Horizontal", "horizontal"], ["Vertical quebrado", "vertical-broken"], ["Horizontal quebrado", "horizontal-broken"]]) {
        await page.getByRole("tab", { name: label, exact: true }).click();
        await expect(table.getByRole("rowheader")).toHaveCount(10);
        await expect(table).toContainText("Açúcares adicionados");
        const [download] = await Promise.all([page.waitForEvent("download"), png.click()]);
        expect((await readFile(await download.path())).subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
        await download.saveAs(testInfo.outputPath(`${key}.png`));
        await expect(png).toBeEnabled();
    }
    const confirmation = page.getByRole("checkbox", { name: /Confirme somente/ });
    await confirmation.check();
    await linear.click();
    await expect(linear).toHaveAttribute("aria-selected", "true");
    await expect(table).toContainText("Porções por embalagem: Cerca de 4");
    const [linearDownload] = await Promise.all([page.waitForEvent("download"), png.click()]);
    expect((await readFile(await linearDownload.path())).subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    await linearDownload.saveAs(testInfo.outputPath("linear.png"));
    await expect(pdf).toBeEnabled();
    const [pdfDownload] = await Promise.all([page.waitForEvent("download"), pdf.click()]);
    const pdfFile = await readFile(await pdfDownload.path());
    expect(pdfFile.subarray(0, 5).toString()).toBe("%PDF-");
    expect(downloads).toEqual([...Array(5).fill("tabela-1 fatia.png"), "tabela-1 fatia.pdf"]);
    expect(errors).toEqual([]);
    await confirmation.uncheck();
    await expect(linear).toBeDisabled();
    await expect(table).toHaveAttribute("data-layout", "vertical");
    await page.getByLabel("Porções/Emb.", { exact: true }).fill("1,5");
    await expect(table).toContainText("Porção: 150 g (1 embalagem)");
    await expect(table).not.toContainText("Porções por embalagem");
    await expect(table.getByRole("row", { name: /Valor energético/ })).toContainText("150");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("tab", { name: "Horizontal quebrado", exact: true }).click();
    await expect(table.getByRole("rowheader")).toHaveCount(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await table.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("mobile.png") });
});

test("classifica e exporta lupa vetorial apenas quando aplicável", async ({ page }, testInfo) => {
    await page.goto("/");
    const values = {
        "Quantidade": "100", "Porções/Emb.": "4", "Medida Caseira (Texto)": "1 unidade",
        "Valor Energético (kcal)": "300", "Carboidratos (g)": "30", "Açúcares Totais (g)": "20",
        "Açúcares Adic. (g)": "15", "Fibras Alimentares (g)": "0", "Proteínas (g)": "1",
        "Gorduras Totais (g)": "10", "Gorduras Saturadas (g)": "6", "Gorduras Trans (g)": "0", "Sódio (mg)": "600",
    };
    for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(value);
    const svgButton = page.getByRole("button", { name: "Baixar lupa SVG" });
    await expect(page.getByText("Avaliação pendente", { exact: true })).toBeVisible();
    await expect(svgButton).toHaveCount(0);
    await page.getByLabel("Categoria do alimento").selectOption("general");
    await page.getByLabel("Forma de comercialização").selectOption("retail");
    await page.getByLabel("Forma de consumo").selectOption("asSold");
    await page.getByLabel("Área do painel principal (cm²)").fill("150");
    await expect(page.getByText("Obrigatória", { exact: true })).toBeVisible();
    const art = page.getByRole("img", { name: /^Alto em/ });
    await expect(art).toHaveAttribute("src", "/front-label/7-vertical.svg");
    await expect(art).toBeVisible();
    expect(await art.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await page.getByLabel("Orientação da lupa").selectOption("horizontal");
    await expect(art).toHaveAttribute("src", "/front-label/7-horizontal.svg");
    const [download] = await Promise.all([page.waitForEvent("download"), svgButton.click()]);
    const svg = await readFile(await download.path(), "utf8");
    expect(svg).toMatch(/width="[\d.]+mm"/);
    expect(svg).toMatch(/height="[\d.]+mm"/);
    expect(svg).toContain("<path");
    await download.saveAs(testInfo.outputPath("lupa.svg"));
    await page.setViewportSize({ width: 390, height: 844 });
    await art.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.screenshot({ path: testInfo.outputPath("lupa-mobile.png") });
    await page.getByLabel("Área do painel principal (cm²)").fill("34,9");
    await expect(page.getByText("Opcional", { exact: true })).toBeVisible();
    await page.getByLabel("Categoria do alimento").selectOption("salt");
    await expect(page.getByText("Vedada", { exact: true })).toBeVisible();
    await expect(svgButton).toHaveCount(0);
    await page.getByLabel("Categoria do alimento").selectOption("general");
    await page.getByLabel("Forma de consumo").selectOption("requiresPreparation");
    await expect(page.getByText("Avaliação pendente", { exact: true })).toBeVisible();
    await expect(svgButton).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Baixar PNG" })).toBeEnabled();
    await page.getByLabel("Área do painel principal (cm²)").fill("150");
    await page.getByLabel("Base da composição preparada").selectOption("ml");
    await page.getByLabel("Açúcar adicionado no preparado (g)").fill("7,5");
    await page.getByLabel("Gordura saturada no preparado (g)").fill("0");
    await page.getByLabel("Sódio no preparado (mg)").fill("300");
    await expect(page.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(art).toHaveAttribute("src", "/front-label/5-horizontal.svg");
    await page.getByLabel("Área do painel principal (cm²)").fill("0,1");
    await expect(svgButton).toBeDisabled();
    await page.getByLabel("Base da composição preparada").selectOption("g");
    await expect(page.getByText("Avaliação pendente", { exact: true })).toBeVisible();
    await page.getByLabel("Categoria do alimento").selectOption("bottledWater");
    await expect(page.getByText("Não aplicável", { exact: true })).toBeVisible();
    await expect(svgButton).toHaveCount(0);
});
