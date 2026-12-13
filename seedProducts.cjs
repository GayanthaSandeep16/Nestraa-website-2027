const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '..', 'src', 'data', 'products.ts');
const outputPath = path.join(__dirname, 'products-seed.json');
const source = fs.readFileSync(dataPath, 'utf8');
const marker = 'export const initialProducts';
const start = source.indexOf(marker);
if (start === -1) {
  throw new Error(`Could not find ${marker} in ${dataPath}`);
}
const slice = source.slice(start);
const arrayStart = slice.indexOf('[');
const arrayEnd = slice.lastIndexOf(']');
if (arrayStart === -1 || arrayEnd === -1) {
  throw new Error('Could not extract product array from source file.');
}
const arrayText = slice.slice(arrayStart, arrayEnd + 1);
const products = eval(`(${arrayText})`);
fs.writeFileSync(outputPath, JSON.stringify(products, null, 2), 'utf8');
console.log(`Wrote ${products.length} products to ${outputPath}`);
