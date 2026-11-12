import sharp from "sharp";

const src = "assets/logo-icon.png";
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;

for (let i = 0; i < data.length; i += channels) {
  const a = data[i + 3];
  if (a === 0) continue;
  const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;

  const isNavyHue = d > 0.001 && h >= 195 && h <= 235 && l < 0.4;
  const isDarkGrayish = d <= 0.08 && l < 0.45; // antialiased edges between navy line and bg
  if (isNavyHue || isDarkGrayish) {
    data[i] = 255; data[i + 1] = 255; data[i + 2] = 255;
  }
}

await sharp(data, { raw: { width, height, channels } }).png().toFile("assets/logo-icon-white.png");
console.log("done");
