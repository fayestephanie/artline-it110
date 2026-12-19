/**
 * Run while the local app is running with GALLERY_BENCHMARK=true and GALLERY_OFFLINE=false.
 * Baseline: uncached 24-item full response, eager cards.
 * Cold: six projected items, no fresh cache reuse; warm: the same page from the fresh cache.
 * Each sample uses a fresh browser context (no browser cache/session reuse).
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.ARTLINE_URL || 'http://127.0.0.1:8000';
const samples = Number(process.env.ARTLINE_SAMPLES || 3);
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ["--no-sandbox", "--no-zygote", "--disable-gpu", "--disable-dev-shm-usage"] } : {}) });
const rows = [];
try {
    for (let i = 1; i <= samples; i++) {
        for (const [mode, query, expected] of [['baseline', '?mode=baseline', 'live'], ['cold', '?mode=cold', 'live'], ['warm', '', 'cache']]) {
            const ctx = await browser.newContext({ viewport: { width: 1365, height: 900 }, ignoreHTTPSErrors: false });
            try {
                const page = await ctx.newPage();
                const start = performance.now();
                await page.goto(base + '/gallery/tradition' + query, { waitUntil: 'domcontentloaded', timeout: 45000 });
                await page.locator('.source-status').waitFor({ timeout: 20000 });
                await page.locator('.art-card').first().waitFor({ timeout: 20000 });
                const readyMs = Math.round(performance.now() - start);
                // Record browser navigation timing; wait until load event has fired.
                await page.waitForLoadState('load', { timeout: 25000 }).catch(() => {});
                const values = await page.evaluate(() => {
                    const nav = performance.getEntriesByType('navigation')[0];
                    return {
                        ttfbMs: Math.round(nav.responseStart),
                        domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
                        loadMs: Math.round(nav.loadEventEnd),
                        cards: document.querySelectorAll('.art-card').length,
                        source: document.querySelector('[data-source]')?.dataset.source,
                        brokenImages: document.querySelectorAll('.image-unavailable').length + [...document.querySelectorAll('.art-image img')].filter(img => img.complete && img.naturalWidth === 0).length
                    };
                });
                const valid = values.source === expected && values.cards === (mode === 'baseline' ? 24 : 6);
                rows.push({ iteration: i, mode, valid, readyMs, ...values });
                console.log(rows.at(-1));
            } catch (err) {
                rows.push({ iteration: i, mode, valid: false, error: String(err.message) });
                console.error(mode, err.message);
            } finally {
                await ctx.close();
            }
        }
    }
} finally {
    await browser.close();
}
function median(values) {
    if (!values.length) return null;
    const sorted = [...values].sort((a,b) => a-b);
    return (sorted[Math.floor((sorted.length-1)/2)] + sorted[Math.ceil((sorted.length-1)/2)]) / 2;
}
const summary = Object.fromEntries(['baseline','cold','warm'].map(mode => {
    const s = rows.filter(r => r.mode === mode && r.valid);
    return [mode, { validSamples: s.length, medianReadyMs: median(s.map(r => r.readyMs)), medianTtfbMs: median(s.map(r => r.ttfbMs)), medianDOMContentLoadedMs: median(s.map(r => r.domContentLoadedMs)), medianLoadMs: median(s.map(r => r.loadMs).filter(v => v > 0)) }];
}));
console.table(summary);
await mkdir('docs/evidence', { recursive: true });
await writeFile('docs/evidence/benchmark-results.json', JSON.stringify({ timestamp: new Date().toISOString(), base, samples, rows, summary }, null, 2));
if (rows.some(r => !r.valid)) {
    console.warn('Some measurements were invalid (offline or unexpected data). Do not use those as live optimization results.');
    process.exitCode = 1;
}
