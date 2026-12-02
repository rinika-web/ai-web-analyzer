
import { describe, it, expect } from "vitest"
import { createMetric, getMetrics } from "./metrics"

describe("createMetric", () => {

    it("should return N/A when audit is missing", () => {
        expect(createMetric(undefined, 1800, 3000)).toEqual({
            value: "N/A",
            status: "Unknown"
        })
    })

    it("should return N/A when audit is null", () => {
        expect(createMetric(null, 1800, 3000)).toEqual({
            value: "N/A",
            status: "Unknown"
        })
    })

    it("should return Good for a value below the good threshold", () => {
        const audit = {
            displayValue: "1.2 s",
            numericValue: 1200
        }

        expect(createMetric(audit, 1800, 3000)).toEqual({
            value: "1.2 s",
            status: "Good"
        })
    })

    it("should return Needs Improvement for a value between thresholds", () => {
        const audit = {
            displayValue: "2.5 s",
            numericValue: 2500
        }

        expect(createMetric(audit, 1800, 3000)).toEqual({
            value: "2.5 s",
            status: "Needs Improvement"
        })
    })

    it("should return Poor for a value above the average threshold", () => {
        const audit = {
            displayValue: "4 s",
            numericValue: 4000
        }

        expect(createMetric(audit, 1800, 3000)).toEqual({
            value: "4 s",
            status: "Poor"
        })
    })
})

describe("getMetrics", () => {

    it("should correctly map Web Vitals", () => {
        const audits = {
            "first-contentful-paint": {
                displayValue: "1.2 s",
                numericValue: 1200
            },
            "largest-contentful-paint": {
                displayValue: "2 s",
                numericValue: 2000
            },
            "cumulative-layout-shift": {
                displayValue: "0.05",
                numericValue: 0.05
            }
        }

        const result = getMetrics(audits)

        expect(result.webVitals).toEqual({
            fcp: { value: "1.2 s", status: "Good" },
            lcp: { value: "2 s", status: "Good" },
            cls: { value: "0.05", status: "Good" }
        })
    })

    it("should correctly map performance metrics", () => {
        const audits = {
            "speed-index": {
                displayValue: "3.0 s",
                numericValue: 3000
            },
            "total-blocking-time": {
                displayValue: "150 ms",
                numericValue: 150
            },
            "interactive": {
                displayValue: "5.0 s",
                numericValue: 5000
            },
            "server-response-time": {
                displayValue: "600 ms",
                numericValue: 600
            },
            "total-byte-weight": {
                displayValue: "1 MB",
                numericValue: 1000000
            }
        }

        const result = getMetrics(audits)

        expect(result.performance).toEqual({
            speedIndex: { value: "3.0 s", status: "Good" },
            tbt: { value: "150 ms", status: "Good" },
            tti: { value: "5.0 s", status: "Needs Improvement" },
            ttfb: { value: "600 ms", status: "Good" },
            totalByteWeight: { value: "1 MB", status: "Good" }
        })
    })

    it("should correctly extract diagnostic values", () => {
        const audits = {
            "dom-size-insight": {
                displayValue: "500 elements"
            },
            "network-requests": {
                details: {
                    items: [{}, {}, {}]
                }
            },
            "render-blocking-insight": {
                displayValue: "2 resources"
            },
            "unused-css-rules": {
                displayValue: "20 KiB"
            },
            "unused-javascript": {
                displayValue: "50 KiB"
            },
            "image-delivery-insight": {
                displayValue: "100 KiB"
            },
            "cache-insight": {
                displayValue: "3 resources"
            }
        }

        const result = getMetrics(audits)

        expect(result.diagnostics).toEqual({
            domSize: "500 elements",
            networkRequests: 3,
            renderBlocking: "2 resources",
            unusedCSS: "20 KiB",
            unusedJS: "50 KiB",
            oversizedImages: "100 KiB",
            cache: "3 resources"
        })
    })

    it("should handle missing audit entries", () => {
        const result = getMetrics({})

        expect(result.webVitals.fcp).toEqual({
            value: "N/A",
            status: "Unknown"
        })

        expect(result.performance.speedIndex).toEqual({
            value: "N/A",
            status: "Unknown"
        })

        expect(result.diagnostics.domSize).toBeUndefined()
        expect(result.diagnostics.networkRequests).toBeUndefined()
    })
})
