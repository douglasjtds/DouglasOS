import { test, expect } from "@playwright/test";
import { desktopIcon, gotoDesktop, startButton, startItem, windowById, windows, expectCvTab } from "./helpers";

const DESKTOP_APPS = [
  "about",
  "experience",
  "projects",
  "skills",
  "how-i-work-with-ai",
  "contact",
] as const;

test.describe("app launchers", () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page);
  });

  for (const appId of DESKTOP_APPS) {
    test(`"${appId}" opens a window with content on a single click`, async ({ page }) => {
      await desktopIcon(page, appId).click();
      const win = windowById(page, appId);
      await expect(win).toBeVisible();
      await expect(win).not.toBeEmpty();
    });
  }

  test("resume.pdf opens in a new tab instead of a window", async ({ page }) => {
    await expectCvTab(page, () => desktopIcon(page, "resume").click());
    await expect(windows(page)).toHaveCount(0);
  });

  test("resume.pdf's context menu → Download still saves the file", async ({ page }) => {
    await desktopIcon(page, "resume").click({ button: "right" });
    const downloadPromise = page.waitForEvent("download");
    await page.locator('[data-icon-menu-item="download"]').click();
    expect((await downloadPromise).suggestedFilename()).toBe("Douglas-Tertuliano-CV.pdf");
    await expect(windows(page)).toHaveCount(0);
  });

  test("Display Properties opens from the Start menu (no desktop icon)", async ({ page }) => {
    await expect(desktopIcon(page, "display")).toHaveCount(0);
    await startButton(page).click();
    await startItem(page, "display").click();
    await expect(windowById(page, "display")).toBeVisible();
  });
});
