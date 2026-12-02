
import { describe, it, expect } from "vitest"
import { getSeverity } from "./recommendationHelper"

describe("getSeverity", () => {

    it("should return Low for a score above 0.9", () => {
        expect(getSeverity(0.95)).toEqual({
            text: "Low",
            color: "bg-green-500/20 text-green-400"
        })
    })

    it("should return Low for a score exactly equal to 0.9", () => {
        expect(getSeverity(0.9)).toEqual({
            text: "Low",
            color: "bg-green-500/20 text-green-400"
        })
    })

    it("should return Medium for a score between 0.5 and 0.9", () => {
        expect(getSeverity(0.7)).toEqual({
            text: "Medium",
            color: "bg-yellow-500/20 text-yellow-400"
        })
    })

    it("should return Medium for a score exactly equal to 0.5", () => {
        expect(getSeverity(0.5)).toEqual({
            text: "Medium",
            color: "bg-yellow-500/20 text-yellow-400"
        })
    })

    it("should return High for a score below 0.5", () => {
        expect(getSeverity(0.3)).toEqual({
            text: "High",
            color: "bg-red-500/20 text-red-400"
        })
    })

    it("should return High for a score of zero", () => {
        expect(getSeverity(0)).toEqual({
            text: "High",
            color: "bg-red-500/20 text-red-400"
        })
    })

    it("should return Low for a score of one", () => {
        expect(getSeverity(1)).toEqual({
            text: "Low",
            color: "bg-green-500/20 text-green-400"
        })
    })

})
