import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("modelo agregado mantém valores independentes e exporta no mobile", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const values = {
        "Quantidade": "25", "Porções/Emb.": "4", "Medida Caseira (Texto)": "1 unidade",
        "Valor Energético (kcal)": "100", "Carboidratos (g)": "10", "Açúcares Totais (g)": "5",
        "Açúcares Adic. (g)": "2", "Fibras Alimentares (g)": "1", "Proteínas (g)": "2",
        "Gorduras Totais (g)": "3", "Gorduras Saturadas (g)": "1", "Gorduras Trans (g)": "0", "Sódio (mg)": "20",
    };
    for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(value);
    await page.getByRole("checkbox", { name: /alimentos distintos que não exigem consumo conjunto/ }).check();
    const name = page.getByLabel("Nome do alimento");
    const add = page.getByRole("button", { name: "Adicionar alimento à tabela" });
    const svg = page.getByRole("button", { name: "Baixar SVG", exact: true });
    await name.fill("Biscoito");
    await add.click();
    await expect(svg).toBeDisabled();
    await name.fill("Bolo");
    await page.getByLabel("Valor Energético (kcal)", { exact: true }).fill("200");
    await page.getByLabel("Sódio (mg)", { exact: true }).fill("150");
    await add.click();
    const table = page.locator("#tabela-export");
    await expect(table).toHaveAttribute("data-layout", "aggregate");
    await expect(table.getByRole("rowheader")).toHaveCount(10);
    await expect(table.getByRole("row", { name: /Valor energético/ }).locator("td")).toHaveText(["400", "100", "5", "", "800", "200", "10"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    for (const format of ["SVG", "PNG", "PDF"]) {
        const button = page.getByRole("button", { name: `Baixar ${format}`, exact: true });
        await expect(button).toBeEnabled();
        const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
        const bytes = await readFile(await download.path());
        expect(download.suggestedFilename()).toBe(`tabela-agregada.${format.toLowerCase()}`);
        if (format === "SVG") {
            expect(bytes.toString()).toContain("Biscoito");
            expect(bytes.toString()).toContain("Bolo");
        } else if (format === "PNG") expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
        else expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
        await download.saveAs(testInfo.outputPath(`aggregate.${format.toLowerCase()}`));
    }
    await page.getByLabel("Forma de comercialização da embalagem externa").selectOption("retail");
    await page.getByLabel("Área do painel principal externo (cm²)").fill("100");
    for (const product of ["Biscoito", "Bolo"]) {
        const region = page.getByRole("region", { name: `Avaliação frontal de ${product}` });
        await region.getByLabel("Categoria do alimento").selectOption("general");
        await region.getByLabel("Forma de comercialização da unidade").selectOption("retail");
        await region.getByLabel("Forma de consumo").selectOption("asSold");
        await region.getByLabel("Área do painel principal da unidade (cm²)").fill("100");
    }
    const biscuit = page.getByRole("region", { name: "Avaliação frontal de Biscoito" });
    await expect(biscuit.getByText("Dispensada por composição", { exact: true })).toHaveCount(2);
    const cake = page.getByRole("region", { name: "Avaliação frontal de Bolo" });
    const unit = cake.getByRole("region", { name: "Lupa na unidade" });
    const outer = cake.getByRole("region", { name: "Lupa na embalagem externa" });
    await expect(unit.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    const unitExemption = cake.getByRole("checkbox", { name: /esta unidade não pode/ });
    const outerExemption = page.getByRole("checkbox", { name: /todas as lupas aplicáveis/ });
    const outerArea = page.getByLabel("Área do painel principal externo (cm²)");
    await outerArea.fill("");
    await expect(unitExemption).toBeDisabled();
    await expect(unit.getByText("Obrigatória", { exact: true })).toBeVisible();
    await outerArea.fill("100");
    await unitExemption.check();
    await expect(unit.getByText("Opcional", { exact: true })).toBeVisible();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await outerExemption.check();
    await expect(unit.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(outer.getByText("Opcional", { exact: true })).toBeVisible();
    await outerExemption.uncheck();
    await expect(unitExemption).not.toBeChecked();
    await expect(unit.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await cake.getByLabel("Área do painel principal da unidade (cm²)").fill("");
    await expect(outerExemption).toBeDisabled();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await cake.getByLabel("Área do painel principal da unidade (cm²)").fill("100");
    await expect(outerExemption).toBeEnabled();
    await outerExemption.check();
    await expect(outer.getByText("Opcional", { exact: true })).toBeVisible();
    await biscuit.getByLabel("Categoria do alimento").selectOption("");
    await expect(outerExemption).toBeDisabled();
    await expect(outerExemption).not.toBeChecked();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await biscuit.getByLabel("Categoria do alimento").selectOption("general");
    await expect(outerExemption).toBeEnabled();
    await outerExemption.check();
    await expect(outer.getByText("Opcional", { exact: true })).toBeVisible();
    await page.getByLabel("Largura livre (mm)").fill("1");
    await page.getByLabel("Altura livre (mm)").fill("1");
    await expect(page.getByText(/As lupas não cabem lado a lado nem empilhadas/)).toBeVisible();
    await page.getByLabel("Largura livre (mm)").fill("80");
    await page.getByLabel("Altura livre (mm)").fill("60");
    await expect(page.getByText(/Encaixe geométrico possível/)).toBeVisible();
    await page.getByLabel("Altura livre (mm)").fill("80");
    await expect(page.getByText(/Informe dimensões positivas/)).toBeVisible();
    const [download] = await Promise.all([page.waitForEvent("download"), outer.getByRole("button", { name: "Baixar lupa SVG" }).click()]);
    expect(download.suggestedFilename()).toBe("rotulagem-frontal-externa-Bolo-vertical.svg");
    const externalSvg = await readFile(await download.path(), "utf8");
    expect(externalSvg).toContain(">Bolo</text>");
    expect(externalSvg).toMatch(/width="[\d.]+mm" height="[\d.]+mm"/);
    await download.saveAs(testInfo.outputPath("aggregate-frontal-externa.svg"));
    await biscuit.getByLabel("Forma de consumo").selectOption("requiresPreparation");
    await biscuit.getByLabel("Base da composição preparada").selectOption("g");
    await biscuit.getByLabel("Açúcar adicionado no preparado (g)").fill("0");
    await biscuit.getByLabel("Gordura saturada no preparado (g)").fill("0");
    await biscuit.getByLabel("Sódio no preparado (mg)").fill("600");
    await page.getByLabel("Largura livre (mm)").fill("30");
    await page.getByLabel("Altura livre (mm)").fill("30");
    await expect(page.getByText(/As lupas não cabem lado a lado nem empilhadas/)).toBeVisible();
    await page.getByLabel("Largura livre (mm)").fill("60");
    await expect(page.getByText("Encaixe geométrico possível lado a lado.")).toBeVisible();
    await page.getByLabel("Largura livre (mm)").fill("30");
    await page.getByLabel("Altura livre (mm)").fill("60");
    await expect(page.getByText("Encaixe geométrico possível empilhadas.")).toBeVisible();
    const grouping = page.getByRole("checkbox", { name: /Agrupar lupas externas equivalentes/ });
    await expect(grouping).toBeVisible();
    await grouping.check();
    const groupedResult = page.getByRole("group", { name: "Encaixe simultâneo no painel externo" }).getByRole("region", { name: "Lupa na embalagem externa" });
    await expect(groupedResult.getByText("Biscoito / Bolo", { exact: true })).toBeVisible();
    await page.getByLabel("Largura livre (mm)").fill("60");
    await page.getByLabel("Altura livre (mm)").fill("30");
    await expect(page.getByText("Encaixe geométrico possível nas duas disposições.")).toBeVisible();
    await groupedResult.getByLabel("Orientação da lupa").selectOption("horizontal");
    const [groupedDownload] = await Promise.all([page.waitForEvent("download"), groupedResult.getByRole("button", { name: "Baixar lupa SVG" }).click()]);
    expect(groupedDownload.suggestedFilename()).toBe("rotulagem-frontal-externa-Biscoito-Bolo-horizontal.svg");
    expect(await readFile(await groupedDownload.path(), "utf8")).toContain(">Biscoito / Bolo</text>");
    await biscuit.getByLabel("Sódio no preparado (mg)").fill("0");
    await expect(grouping).toHaveCount(0);
    await expect(groupedResult).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("embalagem de unidades idênticas gera uma lupa externa sem identificação individual", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const values = {
        "Quantidade": "25", "Porções/Emb.": "4", "Medida Caseira (Texto)": "1 unidade",
        "Valor Energético (kcal)": "100", "Carboidratos (g)": "10", "Açúcares Totais (g)": "5",
        "Açúcares Adic. (g)": "2", "Fibras Alimentares (g)": "1", "Proteínas (g)": "2",
        "Gorduras Totais (g)": "3", "Gorduras Saturadas (g)": "1", "Gorduras Trans (g)": "0", "Sódio (mg)": "150",
    };
    const mode = page.getByRole("checkbox", { name: /somente unidades de mesma natureza/ });
    await mode.check();
    await expect(page.getByText("Preencha a composição válida para avaliar", { exact: false })).toBeVisible();
    for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(value);
    await page.getByLabel("Forma de comercialização da embalagem externa").selectOption("retail");
    await page.getByLabel("Área do painel principal externo (cm²)").fill("100");
    const region = page.getByRole("region", { name: "Avaliação frontal de Unidades idênticas" });
    await region.getByLabel("Categoria do alimento").selectOption("general");
    await region.getByLabel("Forma de comercialização da unidade").selectOption("retail");
    await region.getByLabel("Forma de consumo").selectOption("asSold");
    await region.getByLabel("Área do painel principal da unidade (cm²)").fill("100");
    const unit = region.getByRole("region", { name: "Lupa na unidade" });
    const outer = region.getByRole("region", { name: "Lupa na embalagem externa" });
    await expect(unit.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(outer.getByRole("img")).toHaveCount(1);
    const [download] = await Promise.all([page.waitForEvent("download"), outer.getByRole("button", { name: "Baixar lupa SVG" }).click()]);
    const svg = await readFile(await download.path(), "utf8");
    expect(svg).not.toContain(">Unidades idênticas</text>");
    await region.getByRole("checkbox", { name: /esta unidade não pode/ }).check();
    await expect(unit.getByText("Opcional", { exact: true })).toBeVisible();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await page.getByRole("checkbox", { name: /alimentos distintos que não exigem/ }).check();
    await expect(mode).not.toBeChecked();
    await expect(outer).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("combina porções de alimentos distintos e avalia a lupa externa separadamente", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const values = {
        "Quantidade": "200", "Porções/Emb.": "0,75", "Medida Caseira (Texto)": "1 copo",
        "Valor Energético (kcal)": "100", "Carboidratos (g)": "10", "Açúcares Totais (g)": "5",
        "Açúcares Adic. (g)": "2", "Fibras Alimentares (g)": "1", "Proteínas (g)": "2",
        "Gorduras Totais (g)": "3", "Gorduras Saturadas (g)": "1", "Gorduras Trans (g)": "0", "Sódio (mg)": "20",
    };
    await page.getByRole("checkbox", { name: /alimentos distintos que exigem consumo conjunto/ }).check();
    for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(value);
    const name = page.getByLabel("Nome do alimento");
    const add = page.getByRole("button", { name: "Adicionar alimento à tabela" });
    const tableExport = page.getByRole("button", { name: "Baixar SVG", exact: true });
    await name.fill("Leite fermentado");
    await add.click();
    await expect(tableExport).toBeDisabled();
    await page.getByLabel("Quantidade", { exact: true }).fill("20");
    await page.getByLabel("Porções/Emb.", { exact: true }).fill("1");
    await page.getByLabel("Sódio (mg)", { exact: true }).fill("1200");
    await name.fill("Granola");
    await add.click();
    const table = page.locator("#tabela-export");
    await expect(table.getByText(/Porção: 170 g/)).toBeVisible();
    await expect(table.getByRole("row", { name: /Valor energético/ }).locator("td")).toHaveText(["103", "175", "9"]);
    const [tableDownload] = await Promise.all([page.waitForEvent("download"), tableExport.click()]);
    expect(tableDownload.suggestedFilename()).toBe("tabela-combinada.svg");
    for (const product of ["Leite fermentado", "Granola", "Combinação"]) {
        const region = page.getByRole("region", { name: `Avaliação frontal de ${product}` });
        await region.getByLabel("Categoria do alimento").selectOption("general");
        await region.getByLabel(/Forma de comercialização/).selectOption("retail");
        await region.getByLabel("Forma de consumo").selectOption("asSold");
        await region.getByLabel(/Área do painel principal/).fill("100");
    }
    const outer = page.getByRole("region", { name: "Lupa na embalagem externa" });
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(outer.getByText("Alto em: Sódio.")).toBeVisible();
    const [lupa] = await Promise.all([page.waitForEvent("download"), outer.getByRole("button", { name: "Baixar lupa SVG" }).click()]);
    expect(lupa.suggestedFilename()).toBe("rotulagem-frontal-externa-Combinação-vertical.svg");
    expect(await readFile(await lupa.path(), "utf8")).not.toContain(">Combinação</text>");
    const granola = page.getByRole("region", { name: "Avaliação frontal de Granola" });
    const granolaUnit = granola.getByRole("region", { name: "Lupa na unidade" });
    const granolaExemption = granola.getByRole("checkbox", { name: /esta unidade não pode/ });
    const outerExemption = page.getByRole("checkbox", { name: /todas as lupas aplicáveis/ });
    await expect(granolaExemption).toBeEnabled();
    await granolaExemption.check();
    await expect(granolaUnit.getByText("Opcional", { exact: true })).toBeVisible();
    await outerExemption.check();
    await expect(granolaExemption).not.toBeChecked();
    await expect(granolaUnit.getByText("Obrigatória", { exact: true })).toBeVisible();
    await expect(outer.getByText("Opcional", { exact: true })).toBeVisible();
    await granolaUnit.getByLabel("Orientação da lupa").selectOption("horizontal");
    await expect(outerExemption).not.toBeChecked();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await granola.getByLabel("Forma de consumo").selectOption("requiresPreparation");
    await granola.getByLabel("Base da composição preparada").selectOption("g");
    await granola.getByLabel("Açúcar adicionado no preparado (g)").fill("15");
    await granola.getByLabel("Gordura saturada no preparado (g)").fill("0");
    await granola.getByLabel("Sódio no preparado (mg)").fill("600");
    await expect(granolaExemption).toBeDisabled();
    await expect(outerExemption).toBeEnabled();
    await granola.getByLabel("Sódio no preparado (mg)").fill("0");
    await expect(outerExemption).toBeDisabled();
    await expect(outer.getByText("Obrigatória", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Remover Granola" }).click();
    await expect(tableExport).toBeDisabled();
    await expect(outer).toHaveCount(0);
    await page.getByLabel("Unidade", { exact: true }).click();
    await page.getByRole("option", { name: "Mililitros (ml)" }).click();
    await name.fill("Bebida");
    await add.click();
    await expect(tableExport).toBeDisabled();
    await page.getByLabel("Unidade da porção combinada").selectOption("g");
    await page.getByLabel("Quantidade total medida da porção combinada").fill("175,5");
    await expect(table.getByText(/Porção: 175,5 g/)).toBeVisible();
    await expect(tableExport).toBeEnabled();
    await page.getByLabel("Unidade da porção combinada").selectOption("ml");
    await expect(page.getByLabel("Quantidade total medida da porção combinada")).toHaveValue("");
    await expect(tableExport).toBeDisabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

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

function expectPhysicalPng(file: Buffer, width: number, height: number, dpi: number) {
    expect(file.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(file.readUInt32BE(16)).toBe(Math.round(width / 25.4 * dpi));
    expect(file.readUInt32BE(20)).toBe(Math.round(height / 25.4 * dpi));
    let count = 0;
    for (let offset = 8; offset + 12 <= file.length;) {
        const length = file.readUInt32BE(offset);
        if (file.toString("ascii", offset + 4, offset + 8) === "pHYs") {
            expect(length).toBe(9);
            expect(file.readUInt32BE(offset + 8)).toBe(Math.round(dpi / 0.0254));
            expect(file.readUInt32BE(offset + 12)).toBe(Math.round(dpi / 0.0254));
            expect(file[offset + 16]).toBe(1);
            count++;
        }
        offset += length + 12;
    }
    expect(count).toBe(1);
}

test("exporta dimensões físicas, densidades e SVG seguro", async ({ page }, testInfo) => {
    await page.goto("/");
    const values = {
        "Quantidade": "100", "Porções/Emb.": "4", "Medida Caseira (Texto)": "1 fatia",
        "Valor Energético (kcal)": "100", "Carboidratos (g)": "20", "Açúcares Totais (g)": "5",
        "Açúcares Adic. (g)": "0", "Fibras Alimentares (g)": "1", "Proteínas (g)": "2,5",
        "Gorduras Totais (g)": "1", "Gorduras Saturadas (g)": "0", "Gorduras Trans (g)": "0", "Sódio (mg)": "0",
    };
    for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(value);
    const png = page.getByRole("button", { name: "Baixar PNG", exact: true });
    const pdf = page.getByRole("button", { name: "Baixar PDF", exact: true });
    const svg = page.getByRole("button", { name: "Baixar SVG", exact: true });
    const dpi = page.getByLabel("Resolução PNG/PDF (DPI)");
    await expect(page.getByText(/^Arte: .* Página:/)).toBeVisible();
    await page.getByLabel("Definir tamanho da página em milímetros").check();
    const width = page.getByLabel("Largura da página (mm)");
    const height = page.getByLabel("Altura da página (mm)");
    await width.fill("1");
    await height.fill("1");
    for (const button of [png, pdf, svg]) await expect(button).toBeDisabled();
    await expect(page.getByText(/^A página é menor que a arte/)).toBeVisible();
    for (const [w, h] of [[80, 100], [100, 80]]) {
        await width.fill(String(w));
        await height.fill(String(h));
        for (const density of [150, 300, 600]) {
            await dpi.selectOption(String(density));
            await expect(png).toBeEnabled();
            const [download] = await Promise.all([page.waitForEvent("download"), png.click()]);
            expectPhysicalPng(await readFile(await download.path()), w, h, density);
            await download.saveAs(testInfo.outputPath(w + "x" + h + "-" + density + "dpi.png"));
        }
        await expect(pdf).toBeEnabled();
        const [pdfDownload] = await Promise.all([page.waitForEvent("download"), pdf.click()]);
        const bytes = await readFile(await pdfDownload.path());
        const box = /\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/.exec(bytes.toString("latin1"));
        expect(box).not.toBeNull();
        expect((Number(box![3]) - Number(box![1])) * 25.4 / 72).toBeCloseTo(w, 2);
        expect((Number(box![4]) - Number(box![2])) * 25.4 / 72).toBeCloseTo(h, 2);
        await pdfDownload.saveAs(testInfo.outputPath("prova-" + w + "x" + h + "mm.pdf"));
        await expect(svg).toBeEnabled();
        const [svgDownload] = await Promise.all([page.waitForEvent("download"), svg.click()]);
        const xml = await readFile(await svgDownload.path(), "utf8");
        expect(xml).toContain('width="' + w + 'mm"');
        expect(xml).toContain('height="' + h + 'mm"');
        expect(xml).toContain("<text");
        expect(xml).toContain("<rect");
        expect(xml).not.toMatch(/<(?:script|foreignObject|image)\b/i);
        await svgDownload.saveAs(testInfo.outputPath("prova-" + w + "x" + h + "mm.svg"));
    }
    await page.getByLabel("Medida Caseira (Texto)").fill("<script>alert(1)</script>");
    await expect(svg).toBeEnabled();
    const [safeDownload] = await Promise.all([page.waitForEvent("download"), svg.click()]);
    const safeXml = await readFile(await safeDownload.path(), "utf8");
    expect(safeXml).not.toMatch(/<script\b/i);
    expect(safeXml).toContain("&lt;script&gt;");
    await width.fill("500");
    await height.fill("500");
    await expect(png).toBeDisabled();
    await expect(pdf).toBeDisabled();
    await expect(svg).toBeEnabled();
    await width.fill("100");
    await height.fill("80");
    await page.setViewportSize({ width: 390, height: 844 });
    await svg.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.screenshot({ path: testInfo.outputPath("exportacao-mobile.png") });
});

test("microinterações respeitam movimento reduzido e anunciam o estado da prévia", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const previewStatus = page.locator(".preview-state");
    await expect(previewStatus).toHaveAttribute("data-state", "waiting");
    await expect(previewStatus).toHaveAttribute("aria-live", "polite");

    const png = page.getByRole("button", { name: "Baixar PNG", exact: true });
    const normalDurations = await png.evaluate(element => getComputedStyle(element).transitionDuration);
    expect(normalDurations.split(",").some(duration => Number.parseFloat(duration) > 0)).toBe(true);

    const horizontalTab = page.getByRole("tab", { name: "Horizontal", exact: true });
    await horizontalTab.hover();
    expect(await horizontalTab.evaluate(element => getComputedStyle(element).transform)).not.toBe("none");

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await png.evaluate(element => getComputedStyle(element).transitionDuration)).toBe("0s");
    expect(await horizontalTab.evaluate(element => getComputedStyle(element).transform)).toBe("none");

    await page.getByLabel("Unidade", { exact: true }).click();
    const selectContent = page.locator('[data-slot="select-content"]');
    await expect(selectContent).toBeVisible();
    expect(await selectContent.evaluate(element => getComputedStyle(element).animationName)).toBe("none");
});
