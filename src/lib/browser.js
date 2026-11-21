/*import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

export async function launchBrowser() {
    return puppeteer.launch({
        args: chromium.args,
        defaultViewport: chromium.defaultViewport,
        executablePath: await chromium.executablePath(),
        headless: true,
    });
}*/

import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

export async function launchBrowser() {

    // Vercel production environment
    if (process.env.VERCEL === "1") {

        return puppeteer.launch({
            args: chromium.args,
            defaultViewport: chromium.defaultViewport,
            executablePath: await chromium.executablePath(),
            headless: true,
        });

    }

    // Local development environment (Windows)
    return puppeteer.launch({
        channel: "chrome",
        headless: true,
    });
}