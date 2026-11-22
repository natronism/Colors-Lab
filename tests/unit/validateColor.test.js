const { validateColor } = require("../../public/js/code.js");

describe("validateColor (add-color form validation)", () => {
  test("accepts a normal color name", () => {
    expect(validateColor("Blue")).toEqual({ valid: true, value: "Blue" });
  });

  test("trims surrounding whitespace", () => {
    expect(validateColor("  Sea Green  ")).toEqual({ valid: true, value: "Sea Green" });
  });

  test("rejects an empty string", () => {
    const result = validateColor("");
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/enter a color/i);
  });

  test("rejects whitespace-only input", () => {
    expect(validateColor("     ").valid).toBe(false);
  });

  test("rejects undefined and null without throwing", () => {
    expect(validateColor(undefined).valid).toBe(false);
    expect(validateColor(null).valid).toBe(false);
  });

  test("rejects names longer than 50 characters", () => {
    expect(validateColor("a".repeat(51)).valid).toBe(false);
    expect(validateColor("a".repeat(50)).valid).toBe(true);
  });
});
