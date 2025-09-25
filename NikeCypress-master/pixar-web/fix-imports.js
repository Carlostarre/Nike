const fs = require('fs');
const path = require('path');

// Función para recorrer directorios recursivamente
function walkDir(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // Si es un directorio, recursivamente buscar archivos
      walkDir(filePath);
    } else if (file.endsWith('.ts')) {
      // Si es un archivo TypeScript, procesar
      fixImports(filePath);
    }
  });
}

// Función para corregir imports en un archivo
function fixImports(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  // Reemplazar "import type" con "import"
  const newContent1 = content.replace(/import\s+type\s+{/g, 'import {');
  if (newContent1 !== content) {
    content = newContent1;
    modified = true;
  }
  
  // Reemplazar "{ type X }" con "{ X }"
  const newContent2 = content.replace(/{\s*type\s+([^,}]+)(\s*,|\s*})/g, '{ $1$2');
  if (newContent2 !== content) {
    content = newContent2;
    modified = true;
  }
  
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed imports in: ${filePath}`);
  }
}

// Iniciar el proceso desde la carpeta src
walkDir('./src');
console.log('Import fixing process completed!');