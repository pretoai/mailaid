const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [16, 48, 128];
const iconDir = path.join(__dirname, '../public/icons');

async function convertIcons() {
  for (const size of sizes) {
    const svgPath = path.join(iconDir, `icon${size}.svg`);
    const pngPath = path.join(iconDir, `icon${size}.png`);

    try {
      await sharp(svgPath)
        .png()
        .toFile(pngPath);
      console.log(`Converted icon${size}.svg to PNG`);
    } catch (error) {
      console.error(`Error converting icon${size}.svg:`, error);
    }
  }
}

convertIcons(); 