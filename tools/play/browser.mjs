// Opens the game in a headless browser, on its own server and with a fresh save. `close` prints the page's errors.
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

export async function openGame() {
  const server = await serve(0);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const problems = new Set();
  page.on("console", (message) => {
    // Failed downloads are reported below, with their address.
    if (["warning", "error"].includes(message.type()) && !message.text().startsWith("Failed to load resource")) problems.add(message.text());
  });
  page.on("pageerror", (error) => problems.add(error.stack));
  page.on("dialog", (dialog) => {
    problems.add(`dialog: ${dialog.message()}`);
    dialog.dismiss();
  });
  // The page's background picture is missing on the original site too.
  page.on("response", (response) => response.status() >= 400 && !response.url().endsWith("/frameBack.jpg") && problems.add(`${response.status()} ${response.url()}`));

  const close = async () => {
    for (const problem of problems) console.error(problem);
    await browser.close();
    server.close();
  };
  try {
    const response = await page.goto(server.url);
    if (!response.ok()) throw new Error(await response.text());
    await page.waitForFunction(() => window.lak?.ProcessManager.instance.mode.equals(lak.AppMode.MENU_BATTLE), null, { timeout: 60_000 });
  } catch (error) {
    await close();
    throw error;
  }
  return { page, close };
}
