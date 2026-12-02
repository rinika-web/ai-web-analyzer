import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { rateLimit } from "./rateLimit";

describe("rateLimit", () => {

    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should allow the first request", () => {
        const result = rateLimit("first-user");

        expect(result).toEqual({
            allowed: true
        });
    });

    it("should allow five requests within the time window", () => {
        for (let i = 0; i < 5; i++) {
            expect(rateLimit("five-user")).toEqual({
                allowed: true
            });
        }
    });

    it("should reject the sixth request", () => {
        for (let i = 0; i < 5; i++) {
            rateLimit("sixth-user");
        }

        const result = rateLimit("sixth-user");

        expect(result.allowed).toBe(false);
        expect(result.retryAfter).toBe(600);
    });

    it("should not count rejected requests", () => {
        for (let i = 0; i < 5; i++) {
            rateLimit("rejected-user");
        }

        rateLimit("rejected-user");
        rateLimit("rejected-user");

        const result = rateLimit("rejected-user");

        expect(result).toEqual({
            allowed: false,
            retryAfter: 600
        });
    });

    it("should maintain separate limits for different users", () => {
        for (let i = 0; i < 5; i++) {
            rateLimit("isolated-user");
        }

        expect(rateLimit("isolated-user").allowed).toBe(false);

        expect(rateLimit("second-user")).toEqual({
            allowed: true
        });
    });

    it("should allow a request after the oldest request expires", () => {
        for (let i = 0; i < 5; i++) {
            rateLimit("expired-user");
        }

        vi.advanceTimersByTime(10 * 60 * 1000);

        const result = rateLimit("expired-user");

        expect(result).toEqual({
            allowed: true
        });
    });

    it("should remove only expired requests within the sliding window", () => {
        for (let i = 0; i < 5; i++) {
            rateLimit("sliding-user");
        }

        vi.advanceTimersByTime(5 * 60 * 1000);

        expect(rateLimit("sliding-user").allowed).toBe(false);

        vi.advanceTimersByTime(5 * 60 * 1000);

        expect(rateLimit("sliding-user")).toEqual({
            allowed: true
        });
    });

});