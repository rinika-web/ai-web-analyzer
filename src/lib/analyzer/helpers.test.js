
import { describe, it, expect } from "vitest"

import {
    metricStatus,
    getCategoryStatus,
    getGrade,
    getHealth
} from "./helpers"

describe("metricStatus", () => {

    it("should return Good when value equals good threshold", () => {
        expect(metricStatus(50, 50, 75)).toBe("Good")
    })

    it("should return Good when value is below good threshold", () => {
        expect(metricStatus(30, 50, 75)).toBe("Good")
    })

    it("should return Needs Improvement between thresholds", () => {
        expect(metricStatus(60, 50, 75)).toBe("Needs Improvement")
    })

    it("should return Needs Improvement when value equals average threshold", () => {
        expect(metricStatus(75, 50, 75)).toBe("Needs Improvement")
    })

    it("should return Poor when value exceeds average threshold", () => {
        expect(metricStatus(90, 50, 75)).toBe("Poor")
    })

})

describe("getCategoryStatus", () => {

    it("should return Good for scores >= 90", () => {
        expect(getCategoryStatus(90)).toBe("Good")
    })

    it("should return Needs Improvement for scores between 50 and 89", () => {
        expect(getCategoryStatus(75)).toBe("Needs Improvement")
    })

    it("should return Poor for scores below 50", () => {
        expect(getCategoryStatus(49)).toBe("Poor")
    })

})

describe("getGrade", () => {

    it("should return A for scores >= 90", () => {
        expect(getGrade(95)).toBe("A")
    })

    it("should return B for scores between 80 and 89", () => {
        expect(getGrade(85)).toBe("B")
    })

    it("should return C for scores between 70 and 79", () => {
        expect(getGrade(75)).toBe("C")
    })

    it("should return D for scores between 60 and 69", () => {
        expect(getGrade(65)).toBe("D")
    })

    it("should return F for scores below 60", () => {
        expect(getGrade(55)).toBe("F")
    })

})

describe("getHealth", () => {

    it("should return Excellent for scores >= 90", () => {
        expect(getHealth(95)).toBe("Excellent")
    })

    it("should return Good for scores between 75 and 89", () => {
        expect(getHealth(80)).toBe("Good")
    })

    it("should return Needs Improvement for scores between 50 and 74", () => {
        expect(getHealth(60)).toBe("Needs Improvement")
    })

    it("should return Poor for scores below 50", () => {
        expect(getHealth(40)).toBe("Poor")
    })

})
