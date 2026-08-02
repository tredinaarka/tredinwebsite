/**
 * Server-side motor database helper.
 * Reads from `/app/data/motors.json` and applies pricing overrides from Mongo.
 * NEVER exposes `listPrice` to callers.
 */
import fs from 'fs';
import path from 'path';
import { computeSellingPrice, DEFAULT_DISCOUNTS } from './config.js';
import { getDb } from '@/lib/mongodb';

const DATA_DIR = path.join(process.cwd(), 'data');
const MOTORS_FILE = path.join(DATA_DIR, 'motors.json');
const META_FILE = path.join(DATA_DIR, 'pricelist-meta.json');
const XLSX_FILE = path.join(process.cwd(), 'public', 'pricelists', 'motor-prices-latest.xlsx');

let _cache = null;
let _cacheMtime = 0;

function loadMotorsRaw() {
  if (!fs.existsSync(MOTORS_FILE)) return [];
  const stat = fs.statSync(MOTORS_FILE);
  const mtime = stat.mtimeMs;
  if (_cache && _cacheMtime === mtime) return _cache;
  const buf = fs.readFileSync(MOTORS_FILE, 'utf-8');
  _cache = JSON.parse(buf);
  _cacheMtime = mtime;
  return _cache;
}

export function invalidateMotorCache() {
  _cache = null;
  _cacheMtime = 0;
}

/** Fetch admin overrides from Mongo `pricing_config` collection. */
export async function getDiscountOverrides() {
  try {
    const db = await getDb();
    const doc = await db.collection('pricing_config').findOne({ _id: 'brand_discounts' });
    if (doc && doc.discounts && typeof doc.discounts === 'object') {
      // sanitise – only accept numbers between 0 and 1
      const out = {};
      for (const [k, v] of Object.entries(doc.discounts)) {
        const n = Number(v);
        if (Number.isFinite(n) && n >= 0 && n <= 1) out[k] = n;
      }
      return out;
    }
  } catch (e) {
    console.error('discount overrides fetch failed', e?.message);
  }
  return {};
}

/** Persist admin discount overrides. */
export async function saveDiscountOverrides(discounts) {
  const clean = {};
  for (const [k, v] of Object.entries(discounts || {})) {
    const n = Number(v);
    if (typeof k === 'string' && k.trim() && Number.isFinite(n) && n >= 0 && n <= 1) {
      clean[k.trim()] = n;
    }
  }
  const db = await getDb();
  await db.collection('pricing_config').updateOne(
    { _id: 'brand_discounts' },
    { $set: { discounts: clean, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
  return clean;
}

/** Return the effective discount map (defaults ⊕ overrides). */
export async function getEffectiveDiscounts() {
  const overrides = await getDiscountOverrides();
  return { ...DEFAULT_DISCOUNTS, ...overrides };
}

/** Strip server-only fields and add sellingPrice. */
function toPublicMotor(m, overrides) {
  const sellingPrice = computeSellingPrice(m.brand, m.listPrice, overrides);
  return {
    id: m.id,
    slug: m.slug,
    phase: m.phase,
    brand: m.brand,
    brandSlug: m.brandSlug,
    efficiency: m.efficiency,
    pole: m.pole,
    hp: m.hp,
    frame: m.frame,
    effectiveFrom: m.effectiveFrom,
    sellingPrice,
  };
}

/** List motors with filters and pagination. */
export async function listMotors({
  brand, efficiency, pole, hpMin, hpMax, q, page = 1, limit = 24, sort = 'brand-asc',
} = {}) {
  const overrides = await getDiscountOverrides();
  let items = loadMotorsRaw();
  if (brand) items = items.filter(m => m.brand.toLowerCase() === String(brand).toLowerCase());
  if (efficiency) items = items.filter(m => m.efficiency.toLowerCase() === String(efficiency).toLowerCase());
  if (pole) items = items.filter(m => m.pole.toLowerCase() === String(pole).toLowerCase());
  if (Number.isFinite(Number(hpMin))) items = items.filter(m => m.hp >= Number(hpMin));
  if (Number.isFinite(Number(hpMax))) items = items.filter(m => m.hp <= Number(hpMax));
  if (q && String(q).trim()) {
    const needle = String(q).trim().toLowerCase();
    items = items.filter(m =>
      m.frame.toLowerCase().includes(needle) ||
      m.brand.toLowerCase().includes(needle) ||
      m.efficiency.toLowerCase().includes(needle) ||
      m.pole.toLowerCase().includes(needle) ||
      String(m.hp).includes(needle)
    );
  }

  // sort
  const [key, dir] = String(sort).split('-');
  const mult = dir === 'desc' ? -1 : 1;
  items = [...items].sort((a, b) => {
    if (key === 'hp') return (a.hp - b.hp) * mult;
    if (key === 'price') return (computeSellingPrice(a.brand, a.listPrice, overrides) - computeSellingPrice(b.brand, b.listPrice, overrides)) * mult;
    // default brand asc → then efficiency → then hp
    if (a.brand !== b.brand) return a.brand.localeCompare(b.brand) * mult;
    if (a.efficiency !== b.efficiency) return a.efficiency.localeCompare(b.efficiency);
    return a.hp - b.hp;
  });

  const total = items.length;
  const p = Math.max(1, Number(page) || 1);
  const l = Math.max(1, Math.min(100, Number(limit) || 24));
  const start = (p - 1) * l;
  const paged = items.slice(start, start + l).map(m => toPublicMotor(m, overrides));

  return { items: paged, total, page: p, limit: l, pages: Math.ceil(total / l) };
}

export async function getMotor(id) {
  const overrides = await getDiscountOverrides();
  const items = loadMotorsRaw();
  const m = items.find(x => x.id === id || x.slug === id);
  if (!m) return null;
  return toPublicMotor(m, overrides);
}

/** Distinct filter options from the current dataset. */
export function getFilters() {
  const items = loadMotorsRaw();
  const brands = [...new Set(items.map(m => m.brand))].sort();
  const efficiencies = [...new Set(items.map(m => m.efficiency))].sort();
  const poles = [...new Set(items.map(m => m.pole))].sort();
  const hps = [...new Set(items.map(m => m.hp))].sort((a, b) => a - b);
  return {
    brands,
    efficiencies,
    poles,
    hps,
    hpMin: hps[0] ?? 0,
    hpMax: hps[hps.length - 1] ?? 0,
    total: items.length,
  };
}

/** Meta about the current uploaded Excel. */
export function getPricelistMeta() {
  let meta = {};
  if (fs.existsSync(META_FILE)) {
    try { meta = JSON.parse(fs.readFileSync(META_FILE, 'utf-8')); } catch {}
  }
  let fileMeta = { exists: false };
  if (fs.existsSync(XLSX_FILE)) {
    const s = fs.statSync(XLSX_FILE);
    fileMeta = {
      exists: true,
      filename: 'motor-prices-latest.xlsx',
      sizeBytes: s.size,
      uploadedAt: s.mtime.toISOString(),
      downloadUrl: '/pricelists/motor-prices-latest.xlsx',
    };
  }
  return { ...meta, ...fileMeta };
}

export function getXlsxPath() {
  return XLSX_FILE;
}
