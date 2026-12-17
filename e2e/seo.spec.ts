import { test, expect } from "@playwright/test";

const origin = "https://tabela-nutricional-six.vercel.app";
const guidePaths = ["/como-fazer-tabela-nutricional", "/rotulagem-nutricional-frontal"];

test("as três páginas expõem conteúdo e metadados próprios no HTML inicial", async ({ request }) => {
  const titles = new Set<string>();
  for (const path of ["/", ...guidePaths]) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    const html = await response.text();
    const canonical = path === "/" ? `${origin}/?` : `${origin}${path}`;
    expect(html).toMatch(new RegExp(`<link rel="canonical" href="${canonical.replaceAll(".", "\\.")}"`));
    expect(html.match(/<h1(?:\s|>)/g)).toHaveLength(1);
    expect(html).toContain('name="description"');
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    expect(title).toBeTruthy();
    titles.add(title!);
    if (path === "/") {
      expect(html).toContain("Como gerar uma tabela nutricional grátis");
      expect(html).toContain('type="application/ld+json"');
      for (const guide of guidePaths) expect(html).toContain(`href="${guide}"`);
    } else {
      expect(html).toContain(`property="og:url" content="${origin}${path}"`);
      expect(html).toContain('href="/"');
      expect(html).toContain(`href="${guidePaths.find(guide => guide !== path)}"`);
      expect(html).not.toContain('type="application/ld+json"');
    }
  }
  expect(titles.size).toBe(3);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/", ...guidePaths]) expect(sitemap).toContain(`<loc>${origin}${path}</loc>`);
});

test("navega pelos guias e retorna ao gerador em viewport móvel", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: /veja o passo a passo/i }).click();
  await expect(page).toHaveURL(/\/como-fazer-tabela-nutricional$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Como fazer uma tabela nutricional");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole("link", { name: /necessidade de rotulagem nutricional frontal/i }).click();
  await expect(page).toHaveURL(/\/rotulagem-nutricional-frontal$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Rotulagem nutricional frontal/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole("link", { name: "Abrir o gerador gratuito" }).click();
  await expect(page.getByRole("heading", { name: "Dados do alimento" })).toBeVisible();
  await expect(page.getByLabel("Quantidade", { exact: true })).toBeEditable();
});
