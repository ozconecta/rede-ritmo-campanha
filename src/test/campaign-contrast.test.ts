import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
function linearRgb(token: string) {
  const match = css.match(new RegExp(`--${token}: oklch\\(([^)]+)\\)`));
  if (!match?.[1]) throw new Error(`Missing token ${token}`);
  const [lightness, chroma, hue] = match[1].split(" ").map(Number);
  if (lightness === undefined || chroma === undefined || hue === undefined)
    throw new Error("Invalid color");
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ] as const;
}
function luminance(token: string) {
  const [r, g, b] = linearRgb(token);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(token: string) {
  const a = luminance(token),
    b = luminance("brand-foreground");
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
it("uses the exact requested #C2410C accent", () => {
  const rgb = linearRgb("brand").map((v) =>
    Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)),
  );
  expect(rgb).toEqual([194, 65, 12]);
});
it("keeps button text contrast at least 4.5:1", () => {
  expect(contrast("brand")).toBeGreaterThanOrEqual(4.5);
});
it("keeps hover text contrast at least 4.5:1", () => {
  expect(contrast("brand-hover")).toBeGreaterThanOrEqual(4.5);
});
