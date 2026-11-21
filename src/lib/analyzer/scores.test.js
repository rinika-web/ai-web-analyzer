
import { describe, it, expect } from "vitest";
import { getScores } from "./scores";

describe("getScores", () => {

    it("should calculate all category scores correctly", () => {
        const categories = {
            seo: { score: 0.95 },
            performance: { score: 0.85 },
            accessibility: { score: 0.75 },
            "best-practices": { score: 0.65 }
        };

        const result = getScores(categories);

        expect(result.seo.score).toBe(95);
        expect(result.performance.score).toBe(85);
        expect(result.accessibility.score).toBe(75);
        expect(result.bestPractices.score).toBe(65);
    });

    it("should calculate the overall score correctly", () => {
        const categories = {
            seo: { score: 0.95 },
            performance: { score: 0.85 },
            accessibility: { score: 0.75 },
            "best-practices": { score: 0.65 }
        };

        const result = getScores(categories);

        expect(result.overall.score).toBe(80);
    });

    it("should return the correct grade", () => {
        const categories = {
            seo: { score: 0.95 },
            performance: { score: 0.95 },
            accessibility: { score: 0.95 },
            "best-practices": { score: 0.95 }
        };

        const result = getScores(categories);

        expect(result.overall.grade).toBe("A");
    });

    it("should return the correct health status", () => {
        const categories = {
            seo: { score: 0.80 },
            performance: { score: 0.80 },
            accessibility: { score: 0.80 },
            "best-practices": { score: 0.80 }
        };

        const result = getScores(categories);

        expect(result.overall.health).toBe("Good");
    });

    it("should handle missing categories as zero", () => {
        const categories = {
            seo: { score: 0.90 },
            performance: { score: 0.80 }
        };

        const result = getScores(categories);

        expect(result.accessibility.score).toBe(0);
        expect(result.bestPractices.score).toBe(0);
    });

    it("should return Poor status for a category score below 50", () => {
        const categories = {
            seo: { score: 0.40 },
            performance: { score: 0.40 },
            accessibility: { score: 0.40 },
            "best-practices": { score: 0.40 }
        };

        const result = getScores(categories);

        expect(result.seo.status).toBe("Poor");
    });

});
