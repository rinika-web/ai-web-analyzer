import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import jwt from "jsonwebtoken";
import { verifyToken } from "./auth";

describe("verifyToken", () => {

    const secret = "test-jwt-secret";

    beforeEach(() => {
        vi.stubEnv("JWT_SECRET", secret);
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("should return the payload for a valid token", () => {
        const payload = {
            userId: "user123",
            email: "test@example.com"
        };

        const token = jwt.sign(payload, secret);

        const result = verifyToken(token);

        expect(result.userId).toBe("user123");
        expect(result.email).toBe("test@example.com");
    });

    it("should return null for an invalid token", () => {
        const result = verifyToken("invalid-token");

        expect(result).toBeNull();
    });

    it("should return null for an expired token", () => {
        const token = jwt.sign(
            { userId: "user123" },
            secret,
            { expiresIn: -1 }
        );

        const result = verifyToken(token);

        expect(result).toBeNull();
    });

    it("should return null when the token is signed with a different secret", () => {
        const token = jwt.sign(
            { userId: "user123" },
            "different-secret"
        );

        const result = verifyToken(token);

        expect(result).toBeNull();
    });

    it("should return null for a malformed token", () => {
        const result = verifyToken("not.a.valid.jwt");

        expect(result).toBeNull();
    });

});
