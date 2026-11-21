
import { describe, it, expect } from "vitest";
import { load } from "cheerio";
import { getLinks } from "./links";

describe("getLinks", () => {

    it("should count internal and external links correctly", () => {
        const html = `
            <html>
                <body>
                    <a href="/about">About</a>
                    <a href="/contact">Contact</a>
                    <a href="https://google.com">Google</a>
                    <a href="https://example.com">Example</a>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getLinks($);

        expect(result).toEqual({
            internal: 2,
            external: 2
        });
    });

    it("should count anchor links as internal", () => {
        const html = `
            <html>
                <body>
                    <a href="#about">About section</a>
                    <a href="#contact">Contact section</a>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getLinks($);

        expect(result.internal).toBe(2);
        expect(result.external).toBe(0);
    });

    it("should ignore links without href attributes", () => {
        const html = `
            <html>
                <body>
                    <a>Empty link</a>
                    <a href="/about">About</a>
                    <a href="https://google.com">Google</a>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getLinks($);

        expect(result).toEqual({
            internal: 1,
            external: 1
        });
    });

    it("should ignore empty href attributes", () => {
        const html = `
            <html>
                <body>
                    <a href="">Empty</a>
                    <a href="/about">About</a>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getLinks($);

        expect(result).toEqual({
            internal: 1,
            external: 0
        });
    });

    it("should return zero when no links exist", () => {
        const html = `
            <html>
                <body>
                    <p>No links here</p>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getLinks($);

        expect(result).toEqual({
            internal: 0,
            external: 0
        });
    });

    it("should classify relative paths starting with slash as internal", () => {
        const html = `
            <html>
                <body>
                    <a href="/">Home</a>
                    <a href="/products/item">Product</a>
                    <a href="/blog/article">Blog</a>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getLinks($);

        expect(result.internal).toBe(3);
        expect(result.external).toBe(0);
    });

    it("should classify non-empty links not starting with slash or hash as external", () => {
        const html = `
            <html>
                <body>
                    <a href="mailto:test@example.com">Email</a>
                    <a href="tel:+123456789">Phone</a>
                    <a href="https://google.com">Google</a>
                </body>
            </html>
        `;

        const $ = load(html);
        const result = getLinks($);

        expect(result.internal).toBe(0);
        expect(result.external).toBe(3);
    });

});
