
import { describe, it, expect } from "vitest"
import { getIssues } from "./issues"

describe("getIssues", () => {

    const validData = {
        hasTitle: true,
        hasMetaDescription: true,
        hasLang: true,
        hasCanonical: true,
        hasH1: true,
        twitterCard: true,
        ogTitle: true,
        ogDescription: true,
        ogImage: true,
        favicon: true,
        robots: true,
        structuredData: 1,
        missingAltCount: 0
    }

    it("should return an empty array when all checks pass", () => {
        const result = getIssues(validData)

        expect(result).toEqual([])
    })

    it("should report missing title tag", () => {
        const result = getIssues({
            ...validData,
            hasTitle: false
        })

        expect(result).toContainEqual({
            category: "SEO",
            severity: "High",
            message: "Missing title tag"
        })
    })

    it("should report multiple missing SEO elements", () => {
        const result = getIssues({
            ...validData,
            hasTitle: false,
            hasMetaDescription: false,
            hasCanonical: false
        })

        expect(result).toHaveLength(3)
    })

    it("should report missing structured data when count is zero", () => {
        const result = getIssues({
            ...validData,
            structuredData: 0
        })

        expect(result).toContainEqual({
            category: "SEO",
            severity: "High",
            message: "No structured data found"
        })
    })

    it("should not report missing structured data when count is greater than zero", () => {
        const result = getIssues({
            ...validData,
            structuredData: 3
        })

        expect(result).toEqual([])
    })

    it("should report missing image alt text", () => {
        const result = getIssues({
            ...validData,
            missingAltCount: 2
        })

        expect(result).toContainEqual({
            category: "Accessibility",
            severity: "Medium",
            message: "2 images are missing alt text"
        })
    })

    it("should report SEO and accessibility issues together", () => {
        const result = getIssues({
            ...validData,
            hasTitle: false,
            missingAltCount: 3
        })

        expect(result).toHaveLength(2)
    })

    it("should not report an accessibility issue when missingAltCount is zero", () => {
        const result = getIssues({
            ...validData,
            missingAltCount: 0
        })

        expect(result).toEqual([])
    })

})
