#!/usr/bin/env node
/**
 * Optional URL screenshot capture helper for App Showcase Generator.
 * Captures clean 2x DPR viewport sections while hiding scrollbars and common overlays.
 *
 * Usage:
 *   node capture.mjs --url "https://example.com" --platform desktop --count 4 --out ./showcase-work/raw
 */

import fs from "node:fs";
import path from "node:path";

const VIEWPORTS = {
    mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
    desktop: { width: 1440, height: 900, isMobile: false, hasTouch: false },
};

function parseArgs(argv) {
    const args = {
        url: null,
        platform: "desktop",
        out: "./showcase-work/raw",
        count: 4,
        scale: 2,
        wait: 600,
        fullPage: false,
        keepFixed: false,
    };

    for (let i = 2; i < argv.length; i++) {
        const key = argv[i];
        const next = argv[i + 1];
        if (key === "--url" || key === "-u") { args.url = next; i++; }
        else if (key === "--platform" || key === "-p") { args.platform = next; i++; }
        else if (key === "--out" || key === "-o") { args.out = next; i++; }
        else if (key === "--count" || key === "-c") { args.count = Number(next); i++; }
        else if (key === "--scale" || key === "-s") { args.scale = Number(next); i++; }
        else if (key === "--wait") { args.wait = Number(next); i++; }
        else if (key === "--full-page") { args.fullPage = true; }
        else if (key === "--keep-fixed") { args.keepFixed = true; }
    }
    return args;
}

async function loadPlaywright() {
    try {
        return await import("playwright");
    } catch {
        try {
            return await import("playwright-core");
        } catch {
            console.error(
                "[capture.mjs] Playwright is not installed.\n" +
                "Use your agent's built-in browser tool to capture screenshots, or install Playwright."
            );
            process.exit(2);
        }
    }
}

async function main() {
    const args = parseArgs(process.argv);
    if (!args.url) {
        console.error("Usage: node capture.mjs --url <https://...> [--platform desktop|mobile] [--count 4] [--out ./raw]");
        process.exit(1);
    }

    const vp = VIEWPORTS[args.platform] ?? VIEWPORTS.desktop;
    const outDir = path.resolve(args.out);
    fs.mkdirSync(outDir, { recursive: true });

    const { chromium } = await loadPlaywright();
    const browser = await chromium.launch({ headless: true });

    try {
        const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            deviceScaleFactor: args.scale,
            isMobile: vp.isMobile,
            hasTouch: vp.hasTouch,
        });

        const page = await context.newPage();
        await page.goto(args.url, { waitUntil: "load", timeout: 45000 });
        await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {
            // Continue if analytics/websockets keep the network busy
        });

        // Hide scrollbars and common cookie/chat overlays for clean captures
        await page.addStyleTag({
            content: `
        ::-webkit-scrollbar { display: none !important; }
        html, body { scrollbar-width: none !important; }
        [id*="cookie" i], [class*="cookie" i],
        [id*="consent" i], [class*="consent" i],
        [id*="intercom" i], [class*="intercom" i],
        [id*="crisp" i], [class*="crisp" i],
        iframe[title*="chat" i] {
          display: none !important;
          visibility: hidden !important;
        }
      `,
        });

        if (args.wait > 0) await page.waitForTimeout(args.wait);

        const files = [];

        if (args.fullPage) {
            const fullPath = path.join(outDir, "00-full-page.png");
            await page.screenshot({ path: fullPath, fullPage: true, type: "png" });
            files.push(fullPath);
        }

        const metrics = await page.evaluate(() => ({
            scrollHeight: document.documentElement.scrollHeight,
            innerHeight: window.innerHeight,
        }));

        const maxScroll = Math.max(0, metrics.scrollHeight - metrics.innerHeight);
        const totalShots = Math.max(1, args.count);

        for (let i = 0; i < totalShots; i++) {
            // Hide fixed/sticky headers after capturing the hero so they don't repeat on lower section cards
            if (i === 1 && !args.keepFixed) {
                await page.evaluate(() => {
                    for (const el of document.querySelectorAll("*")) {
                        const pos = getComputedStyle(el).position;
                        if (pos === "fixed" || pos === "sticky") {
                            el.style.setProperty("visibility", "hidden", "important");
                        }
                    }
                });
            }

            const ratio = totalShots === 1 ? 0 : i / (totalShots - 1);
            const targetY = Math.round(maxScroll * ratio);

            await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), targetY);
            if (args.wait > 0) await page.waitForTimeout(Math.min(args.wait, 500));

            const filename = `${String(i + 1).padStart(2, "0")}-${i === 0 ? "hero" : `section-${i + 1}`}.png`;
            const filePath = path.join(outDir, filename);
            await page.screenshot({ path: filePath, type: "png" });
            files.push(filePath);
        }

        console.log(JSON.stringify({
            ok: true,
            url: args.url,
            platform: args.platform,
            viewport: `${vp.width}x${vp.height}@${args.scale}x`,
            files,
        }, null, 2));
    } finally {
        await browser.close();
    }
}

main().catch((err) => {
    console.error("[capture.mjs] Capture failed:", err);
    process.exit(1);
});