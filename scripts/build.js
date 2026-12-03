const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public');
const staticFiles = ['index.html', 'favicon.svg', 'manifest.webmanifest'];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const file of staticFiles) {
  const source = path.join(root, file);
  if (!fs.existsSync(source)) {
    throw new Error(`No se encontró el archivo estático requerido: ${file}`);
  }
  fs.copyFileSync(source, path.join(output, file));
}

console.log(`PULSO listo para Vercel en ${path.relative(root, output)}/`);
