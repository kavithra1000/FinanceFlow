import { beforeEach, vi } from "vitest";

const { generateContent } = vi.hoisted(() => ({ generateContent: vi.fn() }));

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

beforeEach(() => {
  generateContent.mockReset();
  generateContent.mockRejectedValue(new Error("Set a Gemini response in the test."));
});
