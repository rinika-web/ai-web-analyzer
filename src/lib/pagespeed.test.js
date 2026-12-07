import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach,
} from "vitest";

import { getPageSpeed } from "./pagespeed";

describe("PageSpeed API", () => {

    beforeEach(() => {
        vi.stubEnv("PAGESPEED_API_KEY", "test-pagespeed-api-key");
        vi.stubGlobal("fetch", vi.fn());
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it("should call the PageSpeed API with the correct URL and parameters", async () => {
        fetch.mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue({ lighthouseResult: {} }),
        });

        const url = "https://example.com";

        await getPageSpeed(url);

        expect(fetch).toHaveBeenCalledOnce();

        const requestedUrl = fetch.mock.calls[0][0];

        expect(requestedUrl).toContain(
            "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
        );

        expect(requestedUrl).toContain(
            `url=${encodeURIComponent(url)}`
        );

        expect(requestedUrl).toContain("category=PERFORMANCE");
        expect(requestedUrl).toContain("category=ACCESSIBILITY");
        expect(requestedUrl).toContain("category=SEO");
        expect(requestedUrl).toContain("category=BEST_PRACTICES");
        expect(requestedUrl).toContain("strategy=DESKTOP");
        expect(requestedUrl).toContain("key=test-pagespeed-api-key");
    });

    it("should encode special characters in the website URL", async () => {
        fetch.mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue({}),
        });

        const url = "https://example.com/page one?search=hello world";

        await getPageSpeed(url);

        const requestedUrl = fetch.mock.calls[0][0];

        expect(requestedUrl).toContain(
            `url=${encodeURIComponent(url)}`
        );
    });

    it("should return the PageSpeed API JSON response", async () => {
        const mockResponse = {
            lighthouseResult: {
                categories: {
                    performance: { score: 0.85 },
                    accessibility: { score: 0.95 },
                    seo: { score: 0.90 },
                },
            },
        };

        fetch.mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue(mockResponse),
        });

        const result = await getPageSpeed("https://example.com");

        expect(result).toEqual(mockResponse);
    });

    it("should throw an error when the API request fails", async () => {
        fetch.mockResolvedValue({
            ok: false,
        });

        await expect(
            getPageSpeed("https://example.com")
        ).rejects.toThrow("Failed to fetch PageSpeed report");
    });

});