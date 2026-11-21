
import { describe, it, expect } from "vitest";
import { load } from "cheerio";
import { getSeoData } from "./seo";

describe("getSeoData", () => {

    it("should extract basic SEO metadata", () => {
        const html = `
            <html lang="en">
                <head>
                    <meta name="description" content="Test website description">
                    <link rel="canonical" href="https://example.com">
                    <meta name="twitter:card" content="summary_large_image">
                    <meta property="og:title" content="Example Website">
                    <meta property="og:description" content="Open Graph description">
                    <meta property="og:image" content="https://example.com/image.png">
                    <link rel="icon" href="/favicon.ico">
                    <meta name="robots" content="index, follow">
                    <script type="application/ld+json">
                        {"@context":"https://schema.org"}
                    </script>
                </head>
                <body>
                    <h1>Welcome</h1>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getSeoData($, "Example Website");

        expect(result.title).toBe("Example Website");
        expect(result.metaDescription).toBe("Test website description");
        expect(result.canonical).toBe("https://example.com");
        expect(result.twitterCard).toBe("summary_large_image");
        expect(result.ogTitle).toBe("Example Website");
        expect(result.ogDescription).toBe("Open Graph description");
        expect(result.ogImage).toBe("https://example.com/image.png");
        expect(result.favicon).toBe("/favicon.ico");
        expect(result.robots).toBe("index, follow");
        expect(result.htmlLang).toBe("en");
        expect(result.structuredData).toBe(1);
    });

    it("should count headings correctly", () => {
        const html = `
            <html>
                <body>
                    <h1>Heading 1</h1>
                    <h2>Heading 2</h2>
                    <h2>Another H2</h2>
                    <h3>Heading 3</h3>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getSeoData($, "Test");

        expect(result.headings).toEqual({
            h1: 1,
            h2: 2,
            h3: 1
        });
    });

    it("should count images and missing alt attributes", () => {
        const html = `
            <html>
                <body>
                    <img src="one.jpg" alt="First image">
                    <img src="two.jpg">
                    <img src="three.jpg" alt="">
                    <img src="four.jpg" alt="Fourth image">
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getSeoData($, "Test");

        expect(result.imageCount).toBe(4);
        expect(result.missingAltCount).toBe(2);
    });

    it("should count all script elements", () => {
        const html = `
            <html>
                <head>
                    <script src="app.js"></script>
                    <script type="application/ld+json">{}</script>
                </head>
                <body>
                    <script>console.log("test")</script>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getSeoData($, "Test");

        expect(result.scriptCount).toBe(3);
        expect(result.structuredData).toBe(1);
    });

    it("should set validation flags when SEO elements exist", () => {
        const html = `
            <html lang="en">
                <head>
                    <meta name="description" content="Description">
                    <link rel="canonical" href="https://example.com">
                </head>
                <body>
                    <h1>Welcome</h1>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getSeoData($, "Example");

        expect(result.hasTitle).toBe(true);
        expect(result.hasMetaDescription).toBe(true);
        expect(result.hasCanonical).toBe(true);
        expect(result.hasLang).toBe(true);
        expect(result.hasH1).toBe(true);
    });

    it("should identify missing SEO elements", () => {
        const html = `
            <html>
                <head></head>
                <body></body>
            </html>
        `;

        const $ = load(html);
        const result = getSeoData($, "");

        expect(result.hasTitle).toBe(false);
        expect(result.hasMetaDescription).toBe(false);
        expect(result.hasCanonical).toBe(false);
        expect(result.hasLang).toBe(false);
        expect(result.hasH1).toBe(false);
    });

    it("should return zero counts when the page has no headings, images or scripts", () => {
        const html = `
            <html>
                <body></body>
            </html>
        `;

        const $ = load(html);
        const result = getSeoData($, "Test");

        expect(result.imageCount).toBe(0);
        expect(result.scriptCount).toBe(0);
        expect(result.missingAltCount).toBe(0);
        expect(result.headings).toEqual({
            h1: 0,
            h2: 0,
            h3: 0
        });
    });

});
