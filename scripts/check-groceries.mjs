import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../src/data/groceries.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText

const module = { exports: {} }
new Function('exports', 'module', compiled)(module.exports, module)
const { GROCERY_CATALOG, classifyGrocery, grocerySuggestions } = module.exports

const expected = {
  Tomates: 'produce',
  Leche: 'dairy',
  Leches: 'dairy',
  Detergente: 'cleaning',
  Pan: 'bakery',
  'Pan rallado': 'pantry',
  Pollo: 'meat',
  'Pechuga de pavo': 'deli',
  'Jamón serrano': 'deli',
  'Chorizo': 'deli',
  Pescado: 'fish',
  Helado: 'frozen',
  Cerveza: 'drinks',
  'Papel higiénico': 'personal',
  Pañales: 'baby',
  'Pienso para perro': 'pets',
  Tofu: 'other',
  'Aceite de oliva': 'pantry',
  Espagueti: 'pantry',
  Arroces: 'pantry',
  'Leche de fórmula': 'baby',
  Dátiles: 'snacks',
  Trufas: 'snacks',
  Pizza: 'frozen'
}

for (const [name, group] of Object.entries(expected)) {
  const actual = classifyGrocery(name)
  if (actual !== group) {
    throw new Error(`Expected "${name}" in ${group}, got ${actual}`)
  }
}

if (grocerySuggestions('lech').length === 0) {
  throw new Error('Expected suggestions for "lech"')
}

console.log(`Grocery catalog OK (${GROCERY_CATALOG.length} items)`)
