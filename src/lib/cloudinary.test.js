import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from "vitest";

const { configMock, cloudinaryMock } = vi.hoisted(() => {
    const configMock = vi.fn();

    return {
        configMock,
        cloudinaryMock: {
            config: configMock,
        },
    };
});

vi.mock("cloudinary", () => ({
    v2: cloudinaryMock,
}));

describe("cloudinary configuration", () => {

    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();

        vi.stubEnv("CLOUDINARY_CLOUD_NAME", "test-cloud");
        vi.stubEnv("CLOUDINARY_API_KEY", "test-api-key");
        vi.stubEnv("CLOUDINARY_API_SECRET", "test-api-secret");
    });

    it("should configure Cloudinary with environment variables", async () => {
        const { default: cloudinary } = await import("./cloudinary");

        expect(configMock).toHaveBeenCalledOnce();

        expect(configMock).toHaveBeenCalledWith({
            cloud_name: "test-cloud",
            api_key: "test-api-key",
            api_secret: "test-api-secret",
        });

        expect(cloudinary).toBe(cloudinaryMock);
    });

});