const fs = require('fs');
const { createCanvas } = require('canvas');

const sizes = [16, 48, 128];
const iconDir = 'public/icons';

// Create icons directory if it doesn't exist
if (!fs.existsSync(iconDir)) {
  fs.mkdirSync(iconDir, { recursive: true });
}

// Generate icons for each size
sizes.forEach(size => {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Fill background
  ctx.fillStyle = '#4285f4';
  ctx.fillRect(0, 0, size, size);

  // Draw text
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${size * 0.5}px Arial`;
  ctx.fillText('M', size/2, size/2);

  // Save the icon
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(`${iconDir}/icon${size}.png`, buffer);
  console.log(`Generated icon${size}.png`);
}); 