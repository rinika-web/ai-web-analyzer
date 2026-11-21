
import { describe, it, expect } from "vitest"
import { getRecommendations } from "./recommendations"

describe("getRecommendations", () => {

    const createAudit = (overrides = {}) => ({
        id: "image-optimization",
        title: "Improve image delivery",
        description: "Optimize images to reduce loading time. https://example.com/image-guide",
        scoreDisplayMode: "metricSavings",
        score: 0.5,
        displayValue: "Potential savings of 200 KiB",
        numericValue: 200,
        details: {
            overallSavingsMs: 500,
            overallSavingsBytes: 204800
        },
        ...overrides
    })

    it("should return recommendations for eligible audits", () => {
        const audits = {
            image: createAudit()
        }

        const result = getRecommendations(audits)

        expect(result).toHaveLength(1)
        expect(result[0].id).toBe("image-optimization")
    })

    it("should exclude audits with scoreDisplayMode other than metricSavings or informative", () => {
        const audits = {
            image: createAudit({
                scoreDisplayMode: "numeric"
            })
        }

        expect(getRecommendations(audits)).toEqual([])
    })

    it("should include informative audits", () => {
        const audits = {
            image: createAudit({
                scoreDisplayMode: "informative"
            })
        }

        expect(getRecommendations(audits)).toHaveLength(1)
    })

    it("should exclude audits with a perfect score of 1", () => {
        const audits = {
            image: createAudit({
                score: 1
            })
        }

        expect(getRecommendations(audits)).toEqual([])
    })

    it("should exclude ignored audit IDs", () => {
        const ignoredIds = [
            "metrics",
            "diagnostics",
            "network-requests",
            "resource-summary",
            "script-treemap-data",
            "screenshot-thumbnails",
            "final-screenshot"
        ]

        const audits = Object.fromEntries(
            ignoredIds.map(id => [
                id,
                createAudit({ id })
            ])
        )

        expect(getRecommendations(audits)).toEqual([])
    })

    it("should sort recommendations by score in ascending order", () => {
        const audits = {
            first: createAudit({
                id: "first",
                score: 0.8
            }),
            second: createAudit({
                id: "second",
                score: 0.2
            }),
            third: createAudit({
                id: "third",
                score: 0.5
            })
        }

        const result = getRecommendations(audits)

        expect(result.map(audit => audit.id)).toEqual([
            "second",
            "third",
            "first"
        ])
    })

    it("should extract savings and recommendation details", () => {
        const audits = {
            image: createAudit()
        }

        const result = getRecommendations(audits)

        expect(result[0]).toEqual({
            id: "image-optimization",
            title: "Improve image delivery",
            description: "Optimize images to reduce loading time. https://example.com/image-guide",
            displayValue: "Potential savings of 200 KiB",
            score: 0.5,
            numericValue: 200,
            savingsMs: 500,
            savingsBytes: 204800,
            learnMore: "https://example.com/image-guide"
        })
    })

    it("should handle missing optional details and description URL", () => {
        const audits = {
            image: createAudit({
                description: "Improve image delivery",
                details: undefined
            })
        }

        const result = getRecommendations(audits)

        expect(result[0].savingsMs).toBeUndefined()
        expect(result[0].savingsBytes).toBeUndefined()
        expect(result[0].learnMore).toBeUndefined()
    })

    it("should return an empty array when no audits are provided", () => {
        expect(getRecommendations({})).toEqual([])
    })

})
