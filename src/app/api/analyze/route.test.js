import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from "vitest";

// Keep all mocks available to the test file.
const mocks = vi.hoisted(() => ({
    launchBrowser: vi.fn(),
    getPageSpeed: vi.fn(),
    getScores: vi.fn(),
    getMetrics: vi.fn(),
    getSeoData: vi.fn(),
    getLinks: vi.fn(),
    getIssues: vi.fn(),
    getRecommendations: vi.fn(),
    takeScreenshot: vi.fn(),
    getSummary: vi.fn(),
    verifyToken: vi.fn(),
    generateAISummary: vi.fn(),
    rateLimit: vi.fn(),
    measureStage: vi.fn(),

    prisma: {
        analysis: {
            create: vi.fn(),
        },
        issue: {
            createMany: vi.fn(),
        },
        recommendation: {
            createMany: vi.fn(),
        },
    },
}));

// Mock external services and application dependencies.
vi.mock("@/lib/browser", () => ({
    launchBrowser: mocks.launchBrowser,
}));

vi.mock("@/lib/pagespeed", () => ({
    getPageSpeed: mocks.getPageSpeed,
}));

vi.mock("@/lib/analyzer/scores", () => ({
    getScores: mocks.getScores,
}));

vi.mock("@/lib/analyzer/metrics", () => ({
    getMetrics: mocks.getMetrics,
}));

vi.mock("@/lib/analyzer/seo", () => ({
    getSeoData: mocks.getSeoData,
}));

vi.mock("@/lib/analyzer/links", () => ({
    getLinks: mocks.getLinks,
}));

vi.mock("@/lib/analyzer/issues", () => ({
    getIssues: mocks.getIssues,
}));

vi.mock("@/lib/analyzer/recommendations", () => ({
    getRecommendations: mocks.getRecommendations,
}));

vi.mock("@/lib/analyzer/screenshot", () => ({
    takeScreenshot: mocks.takeScreenshot,
}));

vi.mock("@/lib/analyzer/summary", () => ({
    getSummary: mocks.getSummary,
}));

vi.mock("@/lib/prisma", () => ({
    prisma: mocks.prisma,
}));

vi.mock("@/lib/auth", () => ({
    verifyToken: mocks.verifyToken,
}));

vi.mock("@/lib/gemini", () => ({
    generateAISummary: mocks.generateAISummary,
}));

vi.mock("@/lib/rateLimit", () => ({
    rateLimit: mocks.rateLimit,
}));

vi.mock("@/lib/analysisMetrics", () => ({
    measureStage: mocks.measureStage,
}));

import { POST } from "./route";


const browserMock = {
    newPage: vi.fn(),
    close: vi.fn(),
};

const pageMock = {
    setViewport: vi.fn(),
    goto: vi.fn(),
    content: vi.fn(),
    title: vi.fn(),
};

const mockScores = {
    overall: {
        score: 90,
        grade: "A",
        health: "Excellent",
    },
    seo: { score: 90, status: "Good" },
    performance: { score: 85, status: "Needs Improvement" },
    accessibility: { score: 95, status: "Good" },
    bestPractices: { score: 90, status: "Good" },
};

const mockMetrics = {
    webVitals: {},
    performance: {},
    diagnostics: {},
};

const mockSeo = {
    title: "Example Website",
    metaDescription: "Example description",
    hasTitle: true,
    hasMetaDescription: true,
};

const mockLinks = {
    internal: 5,
    external: 3,
};

const mockIssues = [
    {
        category: "SEO",
        severity: "High",
        message: "Missing canonical URL",
    },
];

const mockRecommendations = [
    {
        id: "unused-javascript",
        title: "Reduce unused JavaScript",
        description: "Remove unused JavaScript",
        score: 0.5,
        displayValue: "Potential savings",
        savingsMs: 500,
        savingsBytes: 10000,
        learnMore: null,
    },
];

const mockSummary = {
    health: "Excellent",
    short: "Good website.",
    strengths: ["SEO score is excellent"],
    weaknesses: ["Unused JavaScript detected"],
};

const mockAiSummary = {
    summary: "The website has good overall performance.",
};





function createRequest(body, authorization) {
    const headers = new Headers();

    if (authorization) {
        headers.set("authorization", authorization);
    }

    return new Request("http://localhost/api/analyze", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
    });
}

describe("POST /api/analyze", () => {
    it("should successfully analyze a website and save the results", async () => {
        const request = createRequest(
            { url: "https://example.com" },
            "Bearer valid-token"
        );

        const response = await POST(request);
        const data = await response.json();

        expect(response.status).toBe(200);

        // Authentication and rate limiting
        expect(mocks.verifyToken).toHaveBeenCalledWith("valid-token");
        expect(mocks.rateLimit).toHaveBeenCalledWith("test-user");

        // Browser operations
        expect(mocks.launchBrowser).toHaveBeenCalled();
        expect(browserMock.newPage).toHaveBeenCalled();
        expect(pageMock.goto).toHaveBeenCalledWith(
            "https://example.com",
            {
                waitUntil: "domcontentloaded",
                timeout: 30000,
            }
        );

        // Analyzer operations
        expect(mocks.getScores).toHaveBeenCalled();
        expect(mocks.getMetrics).toHaveBeenCalled();
        expect(mocks.getSeoData).toHaveBeenCalled();
        expect(mocks.getLinks).toHaveBeenCalled();
        expect(mocks.getIssues).toHaveBeenCalled();
        expect(mocks.getRecommendations).toHaveBeenCalled();
        expect(mocks.getSummary).toHaveBeenCalled();

        // AI summary
        expect(mocks.generateAISummary).toHaveBeenCalled();

        // Database operations
        expect(mocks.prisma.analysis.create).toHaveBeenCalled();
        expect(mocks.prisma.issue.createMany).toHaveBeenCalled();
        expect(mocks.prisma.recommendation.createMany).toHaveBeenCalled();

        // Response data
        expect(data.overall).toEqual(mockScores.overall);
        expect(data.seo).toEqual(mockScores.seo);
        expect(data.performance).toEqual(mockScores.performance);
        expect(data.accessibility).toEqual(mockScores.accessibility);
        expect(data.bestPractices).toEqual(mockScores.bestPractices);

        expect(data.details.metrics).toEqual(mockMetrics);
        expect(data.details.links).toEqual(mockLinks);
        expect(data.summary).toEqual(mockSummary);
        expect(data.issues).toEqual(mockIssues);
        expect(data.recommendations).toEqual(mockRecommendations);
        expect(data.aiSummary).toEqual(mockAiSummary);

        // Browser cleanup
        expect(browserMock.close).toHaveBeenCalled();
    });
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.verifyToken.mockReturnValue({
            userId: "test-user",
        });

        mocks.rateLimit.mockReturnValue({
            allowed: true,
        });



        mocks.launchBrowser.mockResolvedValue(browserMock);
        browserMock.newPage.mockResolvedValue(pageMock);

        pageMock.setViewport.mockResolvedValue();
        pageMock.goto.mockResolvedValue();
        pageMock.content.mockResolvedValue("<html><body><h1>Example</h1></body></html>");
        pageMock.title.mockResolvedValue("Example Website");

        mocks.getPageSpeed.mockResolvedValue({
            lighthouseResult: {
                categories: {},
                audits: {},
            },
        });

        mocks.getScores.mockReturnValue(mockScores);
        mocks.getMetrics.mockReturnValue(mockMetrics);
        mocks.getSeoData.mockReturnValue(mockSeo);
        mocks.getLinks.mockReturnValue(mockLinks);
        mocks.getIssues.mockReturnValue(mockIssues);
        mocks.getRecommendations.mockReturnValue(mockRecommendations);
        mocks.getSummary.mockReturnValue(mockSummary);

        mocks.takeScreenshot.mockResolvedValue("https://example.com/screenshot.png");
        mocks.generateAISummary.mockResolvedValue(mockAiSummary);

        mocks.measureStage.mockImplementation(
            async (timings, name, callback) => {
                const start = performance.now();

                try {
                    return await callback();
                } finally {
                    timings[name] = Math.round(performance.now() - start);
                }
            }
        );

        mocks.prisma.analysis.create.mockResolvedValue({
            id: "analysis-1",
        });

        mocks.prisma.issue.createMany.mockResolvedValue({ count: 1 });
        mocks.prisma.recommendation.createMany.mockResolvedValue({ count: 1 });

    });


    it("should return 400 when the URL is invalid", async () => {
        const request = createRequest({
            url: "not-a-valid-url",
        });

        const response = await POST(request);
        const data = await response.json();

        expect(response.status).toBe(400);
        expect(data.error).toBe("Please enter a valid URL");

        expect(mocks.verifyToken).not.toHaveBeenCalled();
        expect(mocks.launchBrowser).not.toHaveBeenCalled();
    });

    it("should return 401 when authorization header is missing", async () => {
        const request = createRequest({
            url: "https://example.com",
        });

        const response = await POST(request);
        const data = await response.json();

        expect(response.status).toBe(401);
        expect(data.error).toBe("Unauthorized");

        expect(mocks.verifyToken).not.toHaveBeenCalled();
        expect(mocks.launchBrowser).not.toHaveBeenCalled();
    });

    it("should reject an invalid authorization format", async () => {
        const request = createRequest(
            { url: "https://example.com" },
            "Basic test-token"
        );

        const response = await POST(request);
        const data = await response.json();

        expect(response.status).toBe(401);
        expect(data.error).toBe("Invalid authorization format");

        expect(mocks.verifyToken).not.toHaveBeenCalled();
        expect(mocks.launchBrowser).not.toHaveBeenCalled();
    });

    it("should reject an invalid token", async () => {
        mocks.verifyToken.mockReturnValue(null);

        const request = createRequest(
            { url: "https://example.com" },
            "Bearer invalid-token"
        );

        const response = await POST(request);
        const data = await response.json();

        expect(response.status).toBe(401);
        expect(data.error).toBe("Invalid token");

        expect(mocks.verifyToken).toHaveBeenCalledWith("invalid-token");
        expect(mocks.rateLimit).not.toHaveBeenCalled();
        expect(mocks.launchBrowser).not.toHaveBeenCalled();
    });

    it("should reject requests when the user exceeds the rate limit", async () => {
        mocks.rateLimit.mockReturnValue({
            allowed: false,
            retryAfter: 120,
        });

        const request = createRequest(
            { url: "https://example.com" },
            "Bearer valid-token"
        );

        const response = await POST(request);
        const data = await response.json();

        expect(response.status).toBe(429);

        expect(data.error).toBe(
            "Too many analysis requests. Please try again later."
        );

        expect(data.retryAfter).toBe(120);

        expect(response.headers.get("Retry-After")).toBe("120");

        expect(mocks.rateLimit).toHaveBeenCalledWith("test-user");
        expect(mocks.launchBrowser).not.toHaveBeenCalled();
    });


        it("should save the analysis even when Gemini fails", async () => {
        mocks.generateAISummary.mockRejectedValue(
            new Error("Gemini unavailable")
        );

        const request = createRequest(
            { url: "https://example.com" },
            "Bearer valid-token"
        );

        const response = await POST(request);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.aiSummary).toBeNull();

        expect(mocks.prisma.analysis.create).toHaveBeenCalled();

        const savedAnalysis =
            mocks.prisma.analysis.create.mock.calls[0][0].data;

        expect(savedAnalysis).not.toHaveProperty("aiSummary");

        expect(mocks.prisma.issue.createMany).toHaveBeenCalled();
        expect(mocks.prisma.recommendation.createMany).toHaveBeenCalled();

        expect(browserMock.close).toHaveBeenCalled();
    });


it("should return 400 and close the browser when page loading fails", async () => {
    pageMock.goto.mockRejectedValue(
        new Error("Navigation failed")
    );

    const request = createRequest(
        { url: "https://example.com" },
        "Bearer valid-token"
    );

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Navigation failed");

    expect(browserMock.close).toHaveBeenCalled();
});

it("should return 400 and close the browser when PageSpeed fails", async () => {
    mocks.getPageSpeed.mockRejectedValue(
        new Error("PageSpeed API unavailable")
    );

    const request = createRequest(
        { url: "https://example.com" },
        "Bearer valid-token"
    );

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("PageSpeed API unavailable");

    expect(browserMock.close).toHaveBeenCalled();
});



it("should return 400 and close the browser when database saving fails", async () => {
    mocks.prisma.analysis.create.mockRejectedValue(
        new Error("Database connection failed")
    );

    const request = createRequest(
        { url: "https://example.com" },
        "Bearer valid-token"
    );

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Database connection failed");

    expect(mocks.prisma.analysis.create).toHaveBeenCalled();
    expect(browserMock.close).toHaveBeenCalled();
});

it("should return 400 when browser launch fails", async () => {
    mocks.launchBrowser.mockRejectedValue(
        new Error("Browser launch failed")
    );

    const request = createRequest(
        { url: "https://example.com" },
        "Bearer valid-token"
    );

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Browser launch failed");

    expect(mocks.launchBrowser).toHaveBeenCalled();
    expect(browserMock.close).not.toHaveBeenCalled();
});



});







it("should return 400 when the request body contains invalid JSON", async () => {
    const request = new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: "{ invalid json",
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();

    expect(mocks.verifyToken).not.toHaveBeenCalled();
    expect(mocks.launchBrowser).not.toHaveBeenCalled();
});