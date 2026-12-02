import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "./auth";

describe("registerSchema", () => {

    it("should accept valid registration data", () => {
        const result = registerSchema.safeParse({
            name: "Rinika",
            email: "rinika@example.com",
            password: "password123"
        });

        expect(result.success).toBe(true);
    });

    it("should trim whitespace from name and email", () => {
        const result = registerSchema.safeParse({
            name: "  Rinika  ",
            email: "  rinika@example.com  ",
            password: "password123"
        });

        expect(result.success).toBe(true);
        expect(result.data.name).toBe("Rinika");
        expect(result.data.email).toBe("rinika@example.com");
    });

    it("should reject names shorter than 2 characters", () => {
        const result = registerSchema.safeParse({
            name: "R",
            email: "rinika@example.com",
            password: "password123"
        });

        expect(result.success).toBe(false);
    });

    it("should reject names longer than 50 characters", () => {
        const result = registerSchema.safeParse({
            name: "R".repeat(51),
            email: "rinika@example.com",
            password: "password123"
        });

        expect(result.success).toBe(false);
    });

    it("should reject invalid email addresses", () => {
        const result = registerSchema.safeParse({
            name: "Rinika",
            email: "invalid-email",
            password: "password123"
        });

        expect(result.success).toBe(false);
    });

    it("should reject passwords shorter than 6 characters", () => {
        const result = registerSchema.safeParse({
            name: "Rinika",
            email: "rinika@example.com",
            password: "12345"
        });

        expect(result.success).toBe(false);
    });

    it("should reject passwords longer than 100 characters", () => {
        const result = registerSchema.safeParse({
            name: "Rinika",
            email: "rinika@example.com",
            password: "p".repeat(101)
        });

        expect(result.success).toBe(false);
    });
});


describe("loginSchema", () => {

    it("should accept valid login data", () => {
        const result = loginSchema.safeParse({
            email: "rinika@example.com",
            password: "password123"
        });

        expect(result.success).toBe(true);
    });

    it("should trim whitespace from email", () => {
        const result = loginSchema.safeParse({
            email: "  rinika@example.com  ",
            password: "password123"
        });

        expect(result.success).toBe(true);
        expect(result.data.email).toBe("rinika@example.com");
    });

    it("should reject invalid email addresses", () => {
        const result = loginSchema.safeParse({
            email: "invalid-email",
            password: "password123"
        });

        expect(result.success).toBe(false);
    });

    it("should reject empty passwords", () => {
        const result = loginSchema.safeParse({
            email: "rinika@example.com",
            password: ""
        });

        expect(result.success).toBe(false);
    });

    it("should reject missing passwords", () => {
        const result = loginSchema.safeParse({
            email: "rinika@example.com"
        });

        expect(result.success).toBe(false);
    });
});
