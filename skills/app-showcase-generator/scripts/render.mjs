#!/usr/bin/env node
/**
 * Deterministic HTML-to-PNG showcase renderer using Playwright Chromium.
 *
 * Usage:
 *   node render.mjs --input ./showcase-work/showcase.html --output ./showcase.png --ratio 4:3 --scale 2
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const RATIO_PRESETS = {
    "4:3": { width: 1600, height: 1200 },
    "16:9": { width: 1920, height: 1080 },
    "1:1": { width: 1440, height: 1440 },
    "9:16": { width: 1080, height: 1920 },
};

function parseArgs(argv) {
    const args = {
        input: null,
        output: "./showcase.png",
        ratio: "4:3",
        width: null,
        height: null,
        scale: 2,
        selector: "#showcase-canvas",
        wait: 250,
    };

    for (let i = 2; i < argv.length; i++) {
        const key = argv[i];
        const next = argv[i + 1];
        if (key === "--input" || key === "-i") { args.input = next; i++; }
        else if (key === "--output" || key === "-o") { args.output = next; i++; }
        else if (key === "--ratio" || key === "-r") { args.ratio = next; i++; }
        else if (key === "--width" || key === "-w") { args.width = Number(next); i++; }
        else if (key === "--height" || key === "-h") { args.height = Number(next); i++; }
        else if (key === "--scale" || key === "-s") { args.scale = Number(next); i++; }
        else if (key === "--selector") { args.selector = next; i++; }
        else if (key === "--wait") { args.wait = Number(next); i++; }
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
                "[render.mjs] Playwright is not installed in this environment.\n" +
                "Install it with: npm install -D playwright && npx playwright install chromium\n" +
                "Or fall back to opening the HTML file in your agent's built-in browser tool and screenshotting #showcase-canvas."
            );
            process.exit(2);
        }
    }
}

async function main() {
    const args = parseArgs(process.argv);

    if (!args.input) {
        console.error("Usage: node render.mjs --input <file.html> --output <out.png> [--ratio 4:3|16:9|1:1|9:16] [--scale 2]");
        process.exit(1);
    }

    const inputPath = path.resolve(args.input);
    if (!fs.existsSync(inputPath)) {
        console.error(`[render.mjs] Input file not found: ${inputPath}`);
        process.exit(1);
    }

    if (!RATIO_PRESETS[args.ratio] && !(args.width && args.height)) {
        console.warn(`[render.mjs] Unknown ratio "${args.ratio}", falling back to "4:3". Valid ratios: ${Object.keys(RATIO_PRESETS).join(", ")}`);
    }
    const preset = RATIO_PRESETS[args.ratio] ?? RATIO_PRESETS["4:3"];
    const width = args.width || preset.width;
    const height = args.height || preset.height;
    const scale = Number.isFinite(args.scale) && args.scale > 0 ? args.scale : 2;

    const outputPath = path.resolve(args.output);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    const { chromium } = await loadPlaywright();
    const browser = await chromium.launch({ headless: true });

    try {
        const context = await browser.newContext({
            viewport: { width, height },
            deviceScaleFactor: scale,
        });
        const page = await context.newPage();

        const fileUrl = pathToFileURL(inputPath).href;
        await page.goto(fileUrl, { waitUntil: "networkidle" });

        // Apply ratio preset or explicit custom dimensions to #showcase-canvas
        await page.evaluate(({ selector, ratio, width, height, hasCustomSize }) => {
            const el = document.querySelector(selector);
            if (!el) return;
            if (ratio) el.setAttribute("data-ratio", ratio);
            if (hasCustomSize) {
                el.style.setProperty("--canvas-w", `${width}px`);
                el.style.setProperty("--canvas-h", `${height}px`);
            }
        }, {
            selector: args.selector,
            ratio: args.ratio,
            width,
            height,
            hasCustomSize: Boolean(args.width || args.height),
        });

        // Wait for fonts and every <img> element to fully decode, and detect broken images
        const brokenImages = await page.evaluate(async () => {
            if (document.fonts?.ready) await document.fonts.ready;
            const imgs = Array.from(document.querySelectorAll("img"));
            await Promise.all(
                imgs.map(async (img) => {
                    if (!img.complete) {
                        await new Promise((resolve) => {
                            img.addEventListener("load", resolve, { once: true });
                            img.addEventListener("error", resolve, { once: true });
                        });
                    }
                    if (typeof img.decode === "function") {
                        try { await img.decode(); } catch { /* ignore decode errors */ }
                    }
                })
            );
            return imgs
                .filter((img) => img.naturalWidth === 0)
                .map((img) => img.getAttribute("src") || "(empty src)");
        });

        if (brokenImages.length > 0) {
            console.warn(`[render.mjs] Warning: ${brokenImages.length} broken image(s) detected: ${brokenImages.join(", ")}`);
        }

        if (args.wait > 0) {
            await page.waitForTimeout(args.wait);
        }

        const canvas = await page.$(args.selector);
        if (canvas) {
            await canvas.screenshot({ path: outputPath, type: "png" });
        } else {
            await page.screenshot({ path: outputPath, type: "png" });
        }

        const result = {
            ok: true,
            output: outputPath,
            ratio: args.ratio,
            logicalSize: `${width}x${height}`,
            pixelSize: `${width * scale}x${height * scale}`,
            scale,
            brokenImages,
        };
        console.log(JSON.stringify(result, null, 2));
    } finally {
        await browser.close();
    }
}

main().catch((err) => {
    console.error("[render.mjs] Render failed:", err);
    process.exit(1);
});