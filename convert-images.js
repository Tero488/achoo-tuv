// Convert images to WebP format for better performance
import sharp from 'sharp';
import { readdir } from 'fs/promises';
import { join } from 'path';

const convertToWebP = async (inputPath, outputPath, quality = 85) => {
  try {
    await sharp(inputPath)
      .webp({ quality })
      .toFile(outputPath);
    console.log(`✓ Converted: ${outputPath}`);
  } catch (err) {
    console.error(`✗ Error converting ${inputPath}:`, err.message);
  }
};

const processDirectory = async (dir) => {
  const files = await readdir(dir);
  const jpgFiles = files.filter(f => f.match(/\.(jpg|jpeg)$/i));
  
  for (const file of jpgFiles) {
    const inputPath = join(dir, file);
    const outputPath = join(dir, file.replace(/\.(jpg|jpeg)$/i, '.webp'));
    await convertToWebP(inputPath, outputPath);
  }
};

// Convert photos
await processDirectory('public/assets/photos');
console.log('\n✅ All photos converted to WebP');
