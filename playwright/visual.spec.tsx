// Screenshots of fixture scenes and of the editor's UI, in light and dark
// themes. VisualCI compares each with the approved one and shows what changed
// for review, so there are no snapshot images in the repository.
import fs from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/experimental-ct-react";

import { Scene } from "./Scene";
import { sceneNames } from "./sceneNames";

import type { Page } from "@playwright/test";

const OUT = process.env.VISUALCI_OUT ?? "visualci-out";
const themes = ["light", "dark"] as const;

const settle = async (page: Page) => {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  // let the static canvas re-render with the loaded fonts
  await page.waitForTimeout(500);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
};

// Text is measured when a scene is created, so mount once to load the fonts,
// then again to build the scene with them.
const mountScene = async (
  mount: (
    component: JSX.Element,
  ) => Promise<{ update: (c: JSX.Element) => Promise<void> }>,
  page: Page,
  props: Parameters<typeof Scene>[0],
) => {
  const component = await mount(<Scene {...props} />);
  await settle(page);
  await component.update(<Scene {...props} generation={1} />);
  await expect(page.locator(".excalidraw")).toBeVisible();
  await settle(page);
};

const shoot = async (page: Page, name: string) => {
  const file = path.join(OUT, `${name}.png`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, animations: "disabled", caret: "hide" });
};

for (const theme of themes) {
  for (const name of sceneNames) {
    test(`scene ${name} ${theme}`, async ({ mount, page }) => {
      await mountScene(mount, page, { name, theme });
      await shoot(page, `scenes/${name}/${theme}`);
    });
  }

  test(`editor ${theme}`, async ({ mount, page }) => {
    await mountScene(mount, page, { name: "shapes", theme, zen: false });
    await shoot(page, `editor/canvas/${theme}`);

    await page.getByTestId("main-menu-trigger").click();
    await settle(page);
    await shoot(page, `editor/main-menu/${theme}`);
    await page.keyboard.press("Escape");

    await page.mouse.click(720, 820);
    await page.keyboard.press("ControlOrMeta+a");
    await settle(page);
    await shoot(page, `editor/selection/${theme}`);

    await page.keyboard.press("Escape");
    await page.getByTestId("main-menu-trigger").click();
    await page.getByTestId("image-export-button").click();
    await expect(page.locator(".ImageExportModal")).toBeVisible();
    await settle(page);
    // the dialog fades in and its preview renders after it opens
    await page.waitForTimeout(1000);
    await shoot(page, `editor/image-export/${theme}`);
  });
}

test.describe("phone", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  for (const theme of themes) {
    test(`editor phone ${theme}`, async ({ mount, page }) => {
      await mountScene(mount, page, { name: "shapes", theme, zen: false });
      await shoot(page, `editor-phone/canvas/${theme}`);
    });
  }
});

test.describe("150% display", () => {
  test.use({ deviceScaleFactor: 1.5 });

  test("image export 150%", async ({ mount, page }) => {
    await mountScene(mount, page, {
      name: "arrows",
      theme: "light",
      zen: false,
    });
    await page.getByTestId("main-menu-trigger").click();
    await page.getByTestId("image-export-button").click();
    await expect(page.locator(".ImageExportModal")).toBeVisible();
    await settle(page);
    await page.waitForTimeout(1000);
    await shoot(page, "editor-150/image-export/light");
  });
});
