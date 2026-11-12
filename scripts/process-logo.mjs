import sharp from "sharp";
import path from "node:path";

const src = path.resolve("Brand_Assets/SmartDrive Logo.jpg");
const outDir = path.resolve("assets");

const meta = await sharp(src).metadata();
console.log("source size", meta.width, meta.height);

// Crop just the icon mark (gear + car + pulse line), top portion of the vertical lockup.
const iconCrop = { left: Math.round(meta.width * 0.10), top: Math.round(meta.height * 0.04), width: Math.round(meta.width * 0.80), height: Math.round(meta.height * 0.47) };

async function keyOutGray(input) {
  const { data, info } = await input.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    // background is a flat mid-gray; key it (and near variants) to transparent
    const isGrayish = Math.abs(r - g) < 12 && Math.abs(g - b) < 12 && Math.abs(r - b) < 12;
    const inBgRange = r > 150 && r < 205;
    if (isGrayish && inBgRange) {
      data[i + 3] = 0;
    }
  }
  return sharp(data, { raw: { width, height, channels } }).png();
}

// Icon-only, transparent bg, for use on any background color.
await (await keyOutGray(sharp(src).extract(iconCrop))).toFile(path.join(outDir, "logo-icon.png"));

// Full lockup (icon + wordmark + subtext), transparent bg.
await (await keyOutGray(sharp(src))).trim({ threshold: 5 }).png().toFile(path.join(outDir, "logo-full.png"));

console.log("done");
