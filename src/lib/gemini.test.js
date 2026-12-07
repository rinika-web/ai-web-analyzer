import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from "vitest";

// Create mocks before importing gemini.js
const { GoogleGenAIMock, generateContentMock } = vi.hoisted(() => {
    const generateContentMock = vi.fn();

    const GoogleGenAIMock = vi.fn(function () {
        return {
            models: {
                generateContent: generateContentMock,
            },
        };
    });

    return {
        GoogleGenAIMock,
        generateContentMock,
    };
});

// Mock Google Gemini SDK
vi.mock("@google/genai", () => ({
    GoogleGenAI: GoogleGenAIMock,
}));

describe("Gemini AI integration", () => {

    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();

        vi.stubEnv("GEMINI_API_KEY", "test-gemini-api-key");

        generateContentMock.mockResolvedValue({
            text: JSON.stringify({
                summary: "Website performance is good.",
                strengths: ["Good SEO", "Fast loading", "Accessible"],
                priorities: ["Optimize images", "Reduce JavaScript"],
                recommendation: "Continue improving performance.",
            }),
        });
    });

    it("should initialize Gemini with the API key and HTTP options", async () => {
        await import("./gemini");

        expect(GoogleGenAIMock).toHaveBeenCalledWith({
            apiKey: "test-gemini-api-key",
            httpOptions: {
                timeout: 120000,
                retryOptions: {
                    attempts: 2,
                    initialDelay: 2,
                    maxDelay: 5,
                    expBase: 2,
                    jitter: 1,
                },
            },
        });
    });

    it("should send the audit report to the correct Gemini model", async () => {
        const { generateAISummary } = await import("./gemini");

        const auditData = {
            performance: 85,
            seo: 90,
        };

        await generateAISummary(auditData);

        expect(generateContentMock).toHaveBeenCalledOnce();

        const request = generateContentMock.mock.calls[0][0];

        expect(request.model).toBe("gemini-3.6-flash");

        expect(request.contents).toContain(
            JSON.stringify(auditData, null, 2)
        );
    });

    it("should return the parsed JSON response", async () => {
        const { generateAISummary } = await import("./gemini");

        const auditData = {
            performance: 85,
            seo: 90,
        };

        const result = await generateAISummary(auditData);

        expect(result).toEqual({
            summary: "Website performance is good.",
            strengths: ["Good SEO", "Fast loading", "Accessible"],
            priorities: ["Optimize images", "Reduce JavaScript"],
            recommendation: "Continue improving performance.",
        });
    });

    it("should reject when Gemini returns invalid JSON", async () => {
        generateContentMock.mockResolvedValue({
            text: "This is not valid JSON",
        });

        const { generateAISummary } = await import("./gemini");

        await expect(
            generateAISummary({ performance: 85 })
        ).rejects.toThrow(SyntaxError);
    });

    it("should propagate Gemini API errors", async () => {
        generateContentMock.mockRejectedValue(
            new Error("Gemini API request failed")
        );

        const { generateAISummary } = await import("./gemini");

        await expect(
            generateAISummary({ performance: 85 })
        ).rejects.toThrow("Gemini API request failed");
    });

});