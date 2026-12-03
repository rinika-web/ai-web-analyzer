import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach,
} from "vitest";

import { launchBrowser } from "./browser";

const {
    launchMock,
    executablePathMock,
    browserInstance,
} = vi.hoisted(() => ({
    launchMock: vi.fn(),
    executablePathMock: vi.fn(),
    browserInstance: { close: vi.fn() },
}));

vi.mock("puppeteer-core", () => ({
    default: {
        launch: launchMock,
    },
}));

vi.mock("@sparticuz/chromium", () => ({
    default: {
        args: ["--no-sandbox"],
        defaultViewport: {
            width: 1280,
            height: 720,
        },
        executablePath: executablePathMock,
    },
}));

describe("launchBrowser", () => {

    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubEnv("VERCEL", "0");

        launchMock.mockResolvedValue(browserInstance);

        executablePathMock.mockResolvedValue(
            "/mock/chromium"
        );
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("should launch Chrome locally", async () => {
        await launchBrowser();

        expect(launchMock).toHaveBeenCalledWith({
            channel: "chrome",
            headless: true,
        });
    });

    it("should not use the serverless Chromium executable locally", async () => {
        await launchBrowser();

        expect(executablePathMock).not.toHaveBeenCalled();
    });

    it("should use serverless Chromium configuration on Vercel", async () => {
        vi.stubEnv("VERCEL", "1");

        await launchBrowser();

        expect(launchMock).toHaveBeenCalledWith({
            args: ["--no-sandbox"],
            defaultViewport: {
                width: 1280,
                height: 720,
            },
            executablePath: "/mock/chromium",
            headless: true,
        });
    });

    it("should resolve the Chromium executable path before launching", async () => {
        vi.stubEnv("VERCEL", "1");

        await launchBrowser();

        expect(executablePathMock).toHaveBeenCalledOnce();

        expect(
            executablePathMock.mock.invocationCallOrder[0]
        ).toBeLessThan(
            launchMock.mock.invocationCallOrder[0]
        );
    });

    it("should return the browser instance", async () => {
        vi.stubEnv("VERCEL", "1");

        const browser = await launchBrowser();

        expect(browser).toBe(browserInstance);
    });

});