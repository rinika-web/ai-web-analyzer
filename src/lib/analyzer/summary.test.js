import { describe, it, expect } from "vitest";
import { getSummary } from "./summary";

describe("getSummary", () => {
    const mockScores = {
        overall: { score: 92, health: "Excellent" },
        seo: { score: 95 },
        performance: { score: 91 },
        accessibility: { score: 94 },
        bestPractices: { score: 90 }
    };

    it("should return the overall health status", () => {
        const result = getSummary({
            scores: mockScores,
            recommendations: []
        });

        expect(result.health).toBe("Excellent");
    });

    it("should return excellent summary when overall score is 90 or above", () => {
        const result = getSummary({
            scores: mockScores,
            recommendations: []
        });

        expect(result.short).toBe(
            "Excellent website with only minor optimization opportunities."
        );
    });

    it("should return good summary when overall score is between 75 and 89", () => {
        const scores = {
            ...mockScores,
            overall: { score: 80, health: "Good" }
        };

        const result = getSummary({ scores, recommendations: [] });

        expect(result.short).toBe(
            "Good website, but several improvements are recommended."
        );
    });

    it("should return significant optimization summary when overall score is below 75", () => {
        const scores = {
            ...mockScores,
            overall: { score: 60, health: "Needs Improvement" }
        };

        const result = getSummary({ scores, recommendations: [] });

        expect(result.short).toBe(
            "Website requires significant optimization."
        );
    });

    it("should identify all strengths when all category scores are 90 or above", () => {
        const result = getSummary({
            scores: mockScores,
            recommendations: []
        });

        expect(result.strengths).toEqual([
            "SEO score is excellent",
            "Performance is excellent",
            "Accessibility is high",
            "Best Practices passed"
        ]);
    });

    it("should return no strengths when all category scores are below 90", () => {
        const scores = {
            overall: { score: 70, health: "Needs Improvement" },
            seo: { score: 80 },
            performance: { score: 75 },
            accessibility: { score: 85 },
            bestPractices: { score: 89 }
        };

        const result = getSummary({ scores, recommendations: [] });

        expect(result.strengths).toEqual([]);
    });

    it("should identify weaknesses from matching recommendation IDs", () => {
        const recommendations = [
            { id: "unused-javascript" },
            { id: "render-blocking-insight" },
            { id: "unused-css-rules" }
        ];

        const result = getSummary({
            scores: mockScores,
            recommendations
        });

        expect(result.weaknesses).toEqual([
            "Unused JavaScript detected",
            "Render-blocking resources found",
            "Unused CSS detected"
        ]);
    });

    it("should return no weaknesses when no recommendation IDs match", () => {
        const result = getSummary({
            scores: mockScores,
            recommendations: [
                { id: "image-delivery-insight" },
                { id: "font-display" }
            ]
        });

        expect(result.weaknesses).toEqual([]);
    });
});