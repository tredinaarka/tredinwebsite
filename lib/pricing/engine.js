import fs from 'fs/promises';
import path from 'path';
import * as XLSX from 'xlsx';
import { calculateSellingPrice, formatIndianCurrency } from './config';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRICE_LIST_JSON = path.join(DATA_DIR, 'motor-pricing.json');
const PRICE_LIST_XLSX = path.join(DATA_DIR, 'motor-pricing.xlsx');

const FALLBACK_ROWS = [
  {
    brand: 'ABB',
    model: 'M2BAX 160M',
    hp: '7.5',
    kw: '5.5',
    pole: '4',
    frame: '160M',
    phase: '3',
    efficiency: 'IE3',
    mounting: 'B3',
    voltage: '415V',
    frequency: '50 Hz',
    listPrice: 84500,
  },
  {
    brand: 'Siemens',
    model: '1LE1503',
    hp: '15',
    kw: '11',
    pole: '4',
    frame: '180L',
    phase: '3',
    efficiency: 'IE3',
    mounting: 'B3',
    voltage: '415V',
    frequency: '50 Hz',
    listPrice: 128500,
  },
  {
    brand: 'CG',
    model: 'PM 181',
    hp: '10',
    kw: '7.5',
    pole: '4',
    frame: '180M',
    phase: '3',
    efficiency: 'IE2',
    mounting: 'B3',
    voltage: '415V',
    frequency: '50 Hz',
    listPrice: 91200,
  },
];

function normalizeFieldName(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findMatchingHeader(headers, matchers) {
  const normalizedHeaders = headers.map((item) => normalizeFieldName(item));
  for (const matcher of matchers) {
    const matched = normalizedHeaders.find((header) => header.includes(matcher));
    if (matched) return matched;
  }
  return null;
}

function getRowValue(row, key) {
  const value = row[key];
  return value ?? row[String(key)] ?? '';
}

function normalizeMotorRow(row) {
  const raw = { ...row };
  const brand = getRowValue(raw, 'brand') || getRowValue(raw, 'manufacturer') || '';
  const model = getRowValue(raw, 'model') || getRowValue(raw, 'part number') || getRowValue(raw, 'partno') || getRowValue(raw, 'product') || '';
  const hp = getRowValue(raw, 'hp') || getRowValue(raw, 'horsepower') || getRowValue(raw, 'power hp') || '';
  const kw = getRowValue(raw, 'kw') || getRowValue(raw, 'kilowatt') || getRowValue(raw, 'kilo watt') || '';
  const pole = getRowValue(raw, 'pole') || getRowValue(raw, 'poles') || getRowValue(raw, 'number of poles') || '';
  const frame = getRowValue(raw, 'frame') || getRowValue(raw, 'frame size') || getRowValue(raw, 'frame size no') || '';
  const phase = getRowValue(raw, 'phase') || getRowValue(raw, 'phases') || '';
  const efficiency = getRowValue(raw, 'efficiency') || getRowValue(raw, 'eff') || '';
  const mounting = getRowValue(raw, 'mounting') || getRowValue(raw, 'mount') || '';
  const voltage = getRowValue(raw, 'voltage') || getRowValue(raw, 'volt') || '';
  const frequency = getRowValue(raw, 'frequency') || getRowValue(raw, 'Hz') || '';
  const listPrice = getRowValue(raw, 'list price') || getRowValue(raw, 'excel price') || getRowValue(raw, 'price') || getRowValue(raw, 'mrp') || 0;

  if (!model) return null;

  return {
    brand: String(brand || 'Other').trim(),
    model: String(model).trim(),
    hp: String(hp).trim(),
    kw: String(kw).trim(),
    pole: String(pole).trim(),
    frame: String(frame).trim(),
    phase: String(phase).trim(),
    efficiency: String(efficiency).trim(),
    mounting: String(mounting).trim(),
    voltage: String(voltage).trim(),
    frequency: String(frequency).trim(),
    listPrice: Number(listPrice || 0),
    onlinePrice: calculateSellingPrice(listPrice, brand),
  };
}

function normalizeExcelRows(sheetRows = []) {
  if (!sheetRows.length) return [];

  const headers = Object.keys(sheetRows[0]);
  const brandHeader = findMatchingHeader(headers, ['brand', 'manufacturer']);
  const modelHeader = findMatchingHeader(headers, ['model', 'part', 'product']);
  const hpHeader = findMatchingHeader(headers, ['hp', 'horsepower']);
  const kwHeader = findMatchingHeader(headers, ['kw', 'kilowatt']);
  const poleHeader = findMatchingHeader(headers, ['pole', 'poles']);
  const frameHeader = findMatchingHeader(headers, ['frame']);
  const phaseHeader = findMatchingHeader(headers, ['phase']);
  const efficiencyHeader = findMatchingHeader(headers, ['efficiency']);
  const mountingHeader = findMatchingHeader(headers, ['mounting', 'mount']);
  const voltageHeader = findMatchingHeader(headers, ['voltage', 'volt']);
  const frequencyHeader = findMatchingHeader(headers, ['frequency', 'hz']);
  const listPriceHeader = findMatchingHeader(headers, ['list price', 'excel price', 'price', 'mrp']);

  return sheetRows
    .map((row) => ({
      brand: brandHeader ? row[brandHeader] : '',
      model: modelHeader ? row[modelHeader] : '',
      hp: hpHeader ? row[hpHeader] : '',
      kw: kwHeader ? row[kwHeader] : '',
      pole: poleHeader ? row[poleHeader] : '',
      frame: frameHeader ? row[frameHeader] : '',
      phase: phaseHeader ? row[phaseHeader] : '',
      efficiency: efficiencyHeader ? row[efficiencyHeader] : '',
      mounting: mountingHeader ? row[mountingHeader] : '',
      voltage: voltageHeader ? row[voltageHeader] : '',
      frequency: frequencyHeader ? row[frequencyHeader] : '',
      listPrice: listPriceHeader ? row[listPriceHeader] : 0,
    }))
    .map(normalizeMotorRow)
    .filter(Boolean);
}

export async function readMotorPricingRows() {
  try {
    await fs.access(PRICE_LIST_JSON);
    const raw = await fs.readFile(PRICE_LIST_JSON, 'utf8');
    const payload = JSON.parse(raw);
    if (Array.isArray(payload?.rows)) {
      return payload.rows.map((row) => ({
        ...row,
        onlinePrice: calculateSellingPrice(row.listPrice, row.brand),
      }));
    }
  } catch {
    // fallback to built-in defaults for non-uploaded environments
  }

  return FALLBACK_ROWS.map((row) => ({
    ...row,
    onlinePrice: calculateSellingPrice(row.listPrice, row.brand),
  }));
}

export async function saveUploadedMotorPricing(file) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  await fs.writeFile(PRICE_LIST_XLSX, buffer);

  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const sheetRows = XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false });
  const rows = normalizeExcelRows(sheetRows);

  const payload = {
    updatedAt: new Date().toISOString(),
    sourceFile: 'motor-pricing.xlsx',
    rows,
  };

  await fs.writeFile(PRICE_LIST_JSON, JSON.stringify(payload, null, 2));

  return {
    rowCount: rows.length,
    updatedAt: payload.updatedAt,
    sourceFile: payload.sourceFile,
  };
}

export async function getLatestPriceListDownloadPath() {
  try {
    await fs.access(PRICE_LIST_XLSX);
    return '/api/admin/pricing/latest-price-list';
  } catch {
    return null;
  }
}

export function buildMotorPriceSummary(rows) {
  return rows.map((row) => ({
    ...row,
    onlinePrice: calculateSellingPrice(row.listPrice, row.brand),
  }));
}

export function toCurrencyLabel(value) {
  return formatIndianCurrency(value);
}
