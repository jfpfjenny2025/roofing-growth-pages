import { test, expect } from "@playwright/test";

test("bilingual sales demo simulates leads without posting data", async ({ page }) => {
  const writes: string[] = [];
  page.on("request", request => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method())) writes.push(request.url());
  });
  await page.goto("/pilot");
  await expect(page.getByRole("heading", { name: "Your roofing business deserves a professional website." })).toBeVisible();
  await expect(page.getByTestId("demo-lead-count")).toHaveText("0");
  await page.getByRole("button", { name: "Español", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tu negocio de roofing merece una página web profesional." })).toBeVisible();
  await page.getByRole("button", { name: "Simular solicitud de cotización" }).click();
  await expect(page.getByTestId("demo-lead-count")).toHaveText("1");
  await expect(page.getByText("Cliente de ejemplo", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Marcar contactado" }).click();
  await expect(page.getByText("Contactado", { exact: true })).toBeVisible();
  await expect(page.getByTestId("demo-lead-count")).toHaveText("0");
  await page.getByRole("button", { name: "Reiniciar demo" }).click();
  await expect(page.getByRole("button", { name: "Simular solicitud de cotización" })).toBeEnabled();
  expect(writes).toEqual([]);
});
