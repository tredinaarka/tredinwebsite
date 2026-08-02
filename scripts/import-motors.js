/* eslint-disable no-console */
/**
 * Reads /app/public/pricelists/motor-prices-latest.xlsx
 * → writes /app/data/motors.json (list of motors with `listPrice`).
 * The list price is kept SERVER-SIDE only. Frontend gets `sellingPrice`.
 *
 * Usage: node scripts/import-motors.js [pathToXlsx]
 */
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const crypto = require('crypto');

const src = process.argv[2] || path.join(__dirname, '..', 'public', 'pricelists', 'motor-prices-latest.xlsx');
const outFile = path.join(__dirname, '..', 'data', 'motors.json');
const metaFile = path.join(__dirname, '..', 'data', 'pricelist-meta.json');

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function normaliseDate(v) {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'number') {
    // Excel serial date
    const d = XLSX.SSF.parse_date_code(v);
    if (!d) return null;
    return `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`;
  }
  const s = String(v).trim();
  if (!s) return null;
  return s.slice(0, 10);
}

function parseHP(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function parsePrice(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function main() {
  if (!fs.existsSync(src)) {
    console.error('Source file not found:', src);
    process.exit(1);
  }

  const wb = XLSX.readFile(src);
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: null });

  const motors = [];
  for (const r of rows) {
    // Expect: Phase, Company, Efficiency, Pole, HP, Frame, Price, EffectiveFrom, EffectiveTo
    const brand = r.Company ? String(r.Company).trim() : null;
    const frame = r.Frame ? String(r.Frame).trim() : null;
    const efficiency = r.Efficiency ? String(r.Efficiency).trim() : null;
    const pole = r.Pole ? String(r.Pole).trim() : null;
    const hp = parseHP(r.HP);
    const listPrice = parsePrice(r.Price);
    if (!brand || !frame || !efficiency || !pole || hp === null || listPrice === null) continue;

    const key = [brand, efficiency, pole, hp, frame].join('|');
    const id = crypto.createHash('md5').update(key).digest('hex').slice(0, 16);

    motors.push({
      id,
      phase: r.Phase ? String(r.Phase).trim() : 'Three Phase',
      brand,
      efficiency,
      pole,
      hp,
      frame,
      listPrice, // kept server-side only – never sent to client
      effectiveFrom: normaliseDate(r.EffectiveFrom),
      effectiveTo: normaliseDate(r.EffectiveTo),
      brandSlug: slugify(brand),
      slug: slugify(`${brand}-${efficiency}-${pole}-${frame}-${hp}hp`),
    });
  }

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(motors, null, 2));

  const stat = fs.statSync(src);
  const meta = {
    filename: path.basename(src),
    sizeBytes: stat.size,
    uploadedAt: stat.mtime.toISOString(),
    motorCount: motors.length,
    brandCounts: motors.reduce((acc, m) => {
      acc[m.brand] = (acc[m.brand] || 0) + 1;
      return acc;
    }, {}),
    efficiencies: [...new Set(motors.map(m => m.efficiency))].sort(),
    poles: [...new Set(motors.map(m => m.pole))].sort(),
    hpMin: Math.min(...motors.map(m => m.hp)),
    hpMax: Math.max(...motors.map(m => m.hp)),
  };
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));

  console.log(`✅ Imported ${motors.length} motors → ${outFile}`);
  console.log(`   Meta → ${metaFile}`);
  console.log('   Brands:', meta.brandCounts);
}

main();
