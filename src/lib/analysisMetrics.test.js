import { describe, it, expect, vi, afterEach } from "vitest";
import { measureStage } from "./analysisMetrics";

describe("measureStage", () => {

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should return the result of the function", async () => {
        const timings = {};
        const fn = vi.fn().mockResolvedValue("success");

        const result = await measureStage(timings, "test", fn);

        expect(result).toBe("success");
        expect(fn).toHaveBeenCalledOnce();
    });

    it("should record the execution time", async () => {
        const timings = {};

        vi.spyOn(performance, "now")
            .mockReturnValueOnce(100)
            .mockReturnValueOnce(250);

        await measureStage(timings, "analysis", async () => "done");

        expect(timings.analysis).toBe(150);
    });

    it("should round the execution time", async () => {
        const timings = {};

        vi.spyOn(performance, "now")
            .mockReturnValueOnce(100)
            .mockReturnValueOnce(150.7);

        await measureStage(timings, "analysis", async () => "done");

        expect(timings.analysis).toBe(51);
    });

    it("should record execution time even if the function throws", async () => {
        const timings = {};

        vi.spyOn(performance, "now")
            .mockReturnValueOnce(100)
            .mockReturnValueOnce(200);

        const fn = vi.fn().mockRejectedValue(new Error("Analysis failed"));

        await expect(
            measureStage(timings, "analysis", fn)
        ).rejects.toThrow("Analysis failed");

        expect(timings.analysis).toBe(100);
    });

    it("should preserve the original error", async () => {
        const timings = {};
        const error = new Error("Custom error");

        vi.spyOn(performance, "now")
            .mockReturnValueOnce(100)
            .mockReturnValueOnce(200);

        await expect(
            measureStage(timings, "analysis", async () => {
                throw error;
            })
        ).rejects.toBe(error);
    });

    it("should wait for an asynchronous operation to complete", async () => {
        const timings = {};

        vi.spyOn(performance, "now")
            .mockReturnValueOnce(100)
            .mockReturnValueOnce(350);

        const fn = vi.fn().mockResolvedValue("completed");

        const result = await measureStage(timings, "database", fn);

        expect(result).toBe("completed");
        expect(timings.database).toBe(250);
    });

});
