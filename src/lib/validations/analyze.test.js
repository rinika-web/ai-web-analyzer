import { describe, it, expect } from "vitest";
import { analyzeSchema } from "./analyze";

describe("analyzeSchema", () => {
    it("should accept a valid URL", () => {
        const result = analyzeSchema.safeParse({
            url: "https://example.com"
        });

        expect(result.success).toBe(true);
    });

    it("should trim whitespace from the URL", () => {
        const result = analyzeSchema.safeParse({
            url: "  https://example.com  "
        });

        expect(result.success).toBe(true);
        expect(result.data.url).toBe("https://example.com");
    });

    it("should reject an invalid URL", () => {
        const result = analyzeSchema.safeParse({
            url: "not-a-valid-url"
        });

        expect(result.success).toBe(false);
    });

    it("should reject an empty URL", () => {
        const result = analyzeSchema.safeParse({
            url: ""
        });

        expect(result.success).toBe(false);
    });

    it("should reject a non-string URL", () => {
        const result = analyzeSchema.safeParse({
            url: 12345
        });

        expect(result.success).toBe(false);
    });

    it("should reject a URL longer than 2048 characters", () => {
        const longUrl = "https://example.com/" + "a".repeat(2048);

        const result = analyzeSchema.safeParse({
            url: longUrl
        });

        expect(result.success).toBe(false);
    });

    it("should accept a URL containing exactly 2048 characters", () => {
        const prefix = "https://example.com/";
        const url = prefix + "a".repeat(2048 - prefix.length);

        const result = analyzeSchema.safeParse({ url });

        expect(result.success).toBe(true);
    });

    it("should reject an object without a URL field", () => {
        const result = analyzeSchema.safeParse({});

        expect(result.success).toBe(false);
    });
});
