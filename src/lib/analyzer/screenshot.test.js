
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { takeScreenshot } from "./screenshot"

const mocks = vi.hoisted(() => ({
    uploadStream: vi.fn(),
    end: vi.fn()
}))

vi.mock("@/lib/cloudinary", () => ({
    default: {
        uploader: {
            upload_stream: mocks.uploadStream
        }
    }
}))

describe("takeScreenshot", () => {

    const screenshotBuffer = Buffer.from("fake-screenshot")
    const secureUrl = "https://res.cloudinary.com/test/image.png"

    let page

    beforeEach(() => {
        vi.clearAllMocks()

        page = {
            screenshot: vi.fn().mockResolvedValue(screenshotBuffer)
        }

        mocks.uploadStream.mockImplementation((options, callback) => ({
            end: mocks.end.mockImplementation((buffer) => {
                callback(null, { secure_url: secureUrl })
            })
        }))
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it("should capture a PNG screenshot of the current viewport", async () => {
        await takeScreenshot(page)

        expect(page.screenshot).toHaveBeenCalledWith({
            fullPage: false,
            type: "png"
        })
    })

    it("should upload the screenshot to the correct Cloudinary folder", async () => {
        await takeScreenshot(page)

        expect(mocks.uploadStream).toHaveBeenCalledWith(
            {
                folder: "ai-website-analyzer/screenshots",
                resource_type: "image"
            },
            expect.any(Function)
        )
    })

    it("should send the screenshot buffer to the upload stream", async () => {
        await takeScreenshot(page)

        expect(mocks.end).toHaveBeenCalledWith(screenshotBuffer)
    })

    it("should return the Cloudinary secure URL after successful upload", async () => {
        const result = await takeScreenshot(page)

        expect(result).toBe(secureUrl)
    })

    it("should throw an error when screenshot capture fails", async () => {
        const screenshotError = new Error("Screenshot capture failed")

        page.screenshot.mockRejectedValue(screenshotError)

        const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {})

        await expect(takeScreenshot(page)).rejects.toThrow(
            "Screenshot capture failed"
        )

        expect(mocks.uploadStream).not.toHaveBeenCalled()
        expect(consoleSpy).toHaveBeenCalled()
    })

    it("should throw an error when Cloudinary upload fails", async () => {
        const uploadError = new Error("Cloudinary upload failed")

        mocks.uploadStream.mockImplementation((options, callback) => ({
            end: mocks.end.mockImplementation(() => {
                callback(uploadError, null)
            })
        }))

        const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {})

        await expect(takeScreenshot(page)).rejects.toThrow(
            "Cloudinary upload failed"
        )

        expect(consoleSpy).toHaveBeenCalled()
    })

})
