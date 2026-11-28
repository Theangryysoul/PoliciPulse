import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  expectNoOverflow,
  makeWorkspace,
  mockWorkspace,
  navigate,
} from "./fixtures";

const footerLinks = [
  ["Instagram", "https://www.instagram.com/get.up.jerry/"],
  ["GitHub", "https://github.com/theangryysoul"],
  ["LinkedIn", "https://www.linkedin.com/in/theangryysoul/"],
  ["Buy Me a Coffee", "https://buymeacoffee.com/theangryysoul"],
] as const;

async function expectSiteFooter(page: Page) {
  const footer = page.getByRole("contentinfo", { name: "Site footer" });
  await expect(footer).toHaveCount(1);
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toContainText("© 2026 PoliciPulse");
  await expect(footer).toContainText("Made with ❤️ by Jerry");
  const credit = footer
    .locator(":scope > span")
    .filter({ hasText: "Made with" });
  await expect
    .poll(async () => {
      const footerBox = await footer.boundingBox();
      const creditBox = await credit.boundingBox();
      if (!footerBox || !creditBox) return Number.POSITIVE_INFINITY;
      return Math.abs(
        creditBox.x + creditBox.width / 2 - (footerBox.x + footerBox.width / 2),
      );
    })
    .toBeLessThanOrEqual(1);
  for (const [name, href] of footerLinks) {
    const link = footer.getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const box = await link.boundingBox();
    const width = page.viewportSize()!.width;
    expect(box && box.x >= 0 && box.x + box.width <= width + 1).toBeTruthy();
  }
  await expect(page.locator("body")).not.toContainText("policipulse", {
    useInnerText: true,
  });
  await expectNoOverflow(page);
}

for (const viewport of [
  { width: 320, height: 740 },
  { width: 1440, height: 900 },
]) {
  test(`public branding and shared footer fit ${viewport.width}px`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    const state = await mockWorkspace(page);
    for (const path of [
      "/",
      "/login",
      "/signup",
      "/auth/recover",
      "/auth/reset-password",
    ]) {
      await page.goto(path);
      await expect(page).toHaveTitle(
        "PoliciPulse | Insurance Data Intelligence",
      );
      await expect(
        page.getByRole("link", { name: "PoliciPulse home", exact: true }),
      ).toBeVisible();
      await expectSiteFooter(page);
    }
    const faviconPath = await page
      .locator('link[rel="icon"]')
      .getAttribute("href");
    expect(faviconPath).toBe("/policipulse-mark.svg");
    const iconResponse = await page.request.get(faviconPath!);
    expect(iconResponse.ok()).toBe(true);
    expect(state.unexpectedRequests).toEqual([]);
  });

  test(`every workspace section has one footer in both themes at ${viewport.width}px`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    const state = await mockWorkspace(page);
    await page.goto("/dashboard");
    for (const theme of ["light", "dark"] as const) {
      await navigate(page, "Settings");
      await page
        .getByRole("radio", {
          name: theme === "light" ? /Light Warm/ : /Dark Near/,
        })
        .click();
      for (const section of [
        "Overview",
        "Policy records",
        "Customers",
        "Import center",
        "Renewal action center",
        "Analytics",
        "Settings",
      ]) {
        await navigate(page, section);
        await expectSiteFooter(page);
      }
    }
    expect(state.unexpectedRequests).toEqual([]);
  });
}

test("onboarding and an empty workspace share the footer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 600 });
  const workspace = makeWorkspace();
  workspace.profile.onboarded = false;
  workspace.policies = [];
  workspace.imports = [];
  await mockWorkspace(page, workspace);
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "set up your workspace",
  );
  await expectSiteFooter(page);
  await page.getByRole("button", { name: "Skip for now", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Start with your own spreadsheets" }),
  ).toBeVisible();
  await expectSiteFooter(page);
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download sample format", exact: true })
    .click();
  expect((await downloadPromise).suggestedFilename()).toBe(
    "policipulse-template.xlsx",
  );
});

test("workspace load errors retain the shared footer", async ({
  page,
}) => {
  const state = await mockWorkspace(page);
  state.failLoads = true;
  await page.goto("/dashboard");
  // The Next.js dev-tools portal also exposes an alert role in development,
  // so narrow to the workspace error itself.
  const error = page.getByRole("alert").filter({ hasText: "Fictional load failure" });
  await expect(error).toContainText("Fictional load failure");
  await expectSiteFooter(page);
});

test("backup and Excel downloads use the new application name", async ({
  page,
}) => {
  await mockWorkspace(page);
  await page.goto("/dashboard");
  await navigate(page, "Settings");
  const backupPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download backup", exact: true })
    .click();
  const backup = await backupPromise;
  expect(backup.suggestedFilename()).toMatch(
    /^PoliciPulse_Example-Agency_backup_\d{4}-\d{2}-\d{2}\.json$/,
  );
  const backupPath = await backup.path();
  expect(backupPath).not.toBeNull();
  expect(JSON.parse(await readFile(backupPath!, "utf8")).app).toBe(
    "PoliciPulse",
  );
  const excelPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download .xlsx", exact: true })
    .click();
  expect((await excelPromise).suggestedFilename()).toMatch(
    /^PoliciPulse_Example-Agency_\d{4}-\d{2}-\d{2}\.xlsx$/,
  );
});
