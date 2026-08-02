import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';
import crypto from 'crypto';
import { getDb } from '@/lib/mongodb';
import { PRODUCTS } from '@/lib/products';
import {
  listMotors,
  getMotor,
  getFilters,
  getPricelistMeta,
  getXlsxPath,
  getDiscountOverrides,
  saveDiscountOverrides,
  getEffectiveDiscounts,
  invalidateMotorCache,
} from '@/lib/pricing/motors';
import { DEFAULT_DISCOUNTS } from '@/lib/pricing/config';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-password',
};

const json = (data, status = 200) => NextResponse.json(data, { status, headers: cors });

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: cors });
}

function getPath(request) {
  const url = new URL(request.url);
  return url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
}

function checkAdmin(request) {
  const pw = request.headers.get('x-admin-password');
  return pw && pw === process.env.ADMIN_PASSWORD;
}

function qp(request) {
  return Object.fromEntries(new URL(request.url).searchParams);
}

export async function GET(request) {
  try {
    const parts = getPath(request);

    if (parts.length === 0) {
      return json({ status: 'ok', service: 'TRED.in API', version: '1.1.0' });
    }

    // GET /api/products
    if (parts[0] === 'products' && parts.length === 1) {
      return json({ products: PRODUCTS });
    }

    // GET /api/products/:slug
    if (parts[0] === 'products' && parts[1]) {
      const product = PRODUCTS.find(p => p.slug === parts[1]);
      if (!product) return json({ error: 'Product not found' }, 404);
      return json({ product });
    }

    // GET /api/motors/filters
    if (parts[0] === 'motors' && parts[1] === 'filters') {
      return json({ filters: getFilters() });
    }

    // GET /api/motors
    if (parts[0] === 'motors' && parts.length === 1) {
      const p = qp(request);
      const res = await listMotors({
        brand: p.brand, efficiency: p.efficiency, pole: p.pole,
        hpMin: p.hp_min, hpMax: p.hp_max, q: p.q,
        page: p.page, limit: p.limit, sort: p.sort,
      });
      return json(res);
    }

    // GET /api/motors/:id
    if (parts[0] === 'motors' && parts[1]) {
      const m = await getMotor(parts[1]);
      if (!m) return json({ error: 'Motor not found' }, 404);
      return json({ motor: m });
    }

    // GET /api/pricelist/meta
    if (parts[0] === 'pricelist' && parts[1] === 'meta') {
      return json({ meta: getPricelistMeta() });
    }

    // GET /api/pricelist/download
    if (parts[0] === 'pricelist' && parts[1] === 'download') {
      const p = getXlsxPath();
      if (!fs.existsSync(p)) return json({ error: 'Price list not available' }, 404);
      const buf = fs.readFileSync(p);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          ...cors,
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="TRED-motor-price-list.xlsx"`,
          'Content-Length': String(buf.length),
        },
      });
    }

    // GET /api/admin/enquiries (protected)
    if (parts[0] === 'admin' && parts[1] === 'enquiries') {
      if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
      const db = await getDb();
      const [rfqs, contacts] = await Promise.all([
        db.collection('rfqs').find({}).sort({ createdAt: -1 }).limit(500).toArray(),
        db.collection('contacts').find({}).sort({ createdAt: -1 }).limit(500).toArray(),
      ]);
      return json({
        rfqs: rfqs.map(({ _id, ...r }) => r),
        contacts: contacts.map(({ _id, ...c }) => c),
      });
    }

    // GET /api/admin/pricing-config (protected)
    if (parts[0] === 'admin' && parts[1] === 'pricing-config') {
      if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
      const overrides = await getDiscountOverrides();
      const effective = await getEffectiveDiscounts();
      return json({
        defaults: DEFAULT_DISCOUNTS,
        overrides,
        effective,
      });
    }

    // GET /api/admin/pricelist (protected) – meta + brand summary
    if (parts[0] === 'admin' && parts[1] === 'pricelist') {
      if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
      return json({ meta: getPricelistMeta(), filters: getFilters() });
    }

    return json({ error: 'Not found' }, 404);
  } catch (e) {
    console.error('API GET error:', e);
    return json({ error: e.message || 'Server error' }, 500);
  }
}

export async function POST(request) {
  try {
    const parts = getPath(request);

    // POST /api/admin/pricelist/upload (multipart) – must be handled BEFORE reading json
    if (parts[0] === 'admin' && parts[1] === 'pricelist' && parts[2] === 'upload') {
      if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
      const form = await request.formData();
      const file = form.get('file');
      if (!file || typeof file === 'string') return json({ error: 'file is required' }, 400);
      const name = file.name || 'upload.xlsx';
      if (!/\.xlsx?$/i.test(name)) return json({ error: 'Only .xlsx / .xls files are accepted' }, 400);
      const arrayBuffer = await file.arrayBuffer();
      const buf = Buffer.from(arrayBuffer);

      // Parse and validate
      let wb;
      try { wb = XLSX.read(buf, { type: 'buffer', cellDates: true }); }
      catch (err) { return json({ error: 'Could not parse Excel: ' + err.message }, 400); }
      const ws = wb.Sheets[wb.SheetNames[0]];
      if (!ws) return json({ error: 'No sheets found in workbook' }, 400);
      const rows = XLSX.utils.sheet_to_json(ws, { defval: null });
      if (!rows.length) return json({ error: 'No data rows in the sheet' }, 400);

      const required = ['Phase', 'Company', 'Efficiency', 'Pole', 'HP', 'Frame', 'Price'];
      const missing = required.filter(k => !(k in rows[0]));
      if (missing.length) return json({ error: `Missing columns: ${missing.join(', ')}` }, 400);

      // Build motors JSON
      const motors = [];
      for (const r of rows) {
        const brand = r.Company ? String(r.Company).trim() : null;
        const frame = r.Frame ? String(r.Frame).trim() : null;
        const efficiency = r.Efficiency ? String(r.Efficiency).trim() : null;
        const pole = r.Pole ? String(r.Pole).trim() : null;
        const hp = r.HP === null || r.HP === undefined || r.HP === '' ? null : Number(r.HP);
        const listPrice = r.Price === null || r.Price === undefined || r.Price === '' ? null : Number(r.Price);
        if (!brand || !frame || !efficiency || !pole || !Number.isFinite(hp) || !Number.isFinite(listPrice) || listPrice <= 0) continue;
        const key = [brand, efficiency, pole, hp, frame].join('|');
        const id = crypto.createHash('md5').update(key).digest('hex').slice(0, 16);
        const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        motors.push({
          id,
          phase: r.Phase ? String(r.Phase).trim() : 'Three Phase',
          brand, brandSlug: slugify(brand),
          efficiency, pole, hp, frame,
          listPrice: Math.round(listPrice),
          effectiveFrom: r.EffectiveFrom instanceof Date
            ? r.EffectiveFrom.toISOString().slice(0, 10)
            : (r.EffectiveFrom ? String(r.EffectiveFrom).slice(0, 10) : null),
          effectiveTo: r.EffectiveTo instanceof Date
            ? r.EffectiveTo.toISOString().slice(0, 10)
            : (r.EffectiveTo ? String(r.EffectiveTo).slice(0, 10) : null),
          slug: slugify(`${brand}-${efficiency}-${pole}-${frame}-${hp}hp`),
        });
      }
      if (!motors.length) return json({ error: 'No valid motor rows found after parsing' }, 400);

      // Persist file + json + meta
      const dataDir = path.join(process.cwd(), 'data');
      const publicDir = path.join(process.cwd(), 'public', 'pricelists');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.mkdirSync(publicDir, { recursive: true });
      const xlsxPath = path.join(publicDir, 'motor-prices-latest.xlsx');
      fs.writeFileSync(xlsxPath, buf);
      fs.writeFileSync(path.join(dataDir, 'motors.json'), JSON.stringify(motors, null, 2));
      const brandCounts = motors.reduce((a, m) => { a[m.brand] = (a[m.brand] || 0) + 1; return a; }, {});
      const meta = {
        filename: 'motor-prices-latest.xlsx',
        originalName: name,
        sizeBytes: buf.length,
        uploadedAt: new Date().toISOString(),
        motorCount: motors.length,
        brandCounts,
      };
      fs.writeFileSync(path.join(dataDir, 'pricelist-meta.json'), JSON.stringify(meta, null, 2));
      invalidateMotorCache();
      return json({ success: true, meta });
    }

    const body = await request.json();

    // POST /api/rfq
    if (parts[0] === 'rfq') {
      const required = ['name', 'email', 'company', 'product', 'message'];
      for (const f of required) {
        if (!body[f] || String(body[f]).trim().length === 0) {
          return json({ error: `Field '${f}' is required` }, 400);
        }
      }
      const doc = {
        id: uuidv4(), type: 'rfq',
        name: String(body.name).trim(),
        email: String(body.email).trim().toLowerCase(),
        phone: String(body.phone || '').trim(),
        company: String(body.company).trim(),
        country: String(body.country || 'India').trim(),
        product: String(body.product).trim(),
        motorRef: String(body.motorRef || '').trim(),
        quantity: String(body.quantity || '').trim(),
        specifications: String(body.specifications || '').trim(),
        message: String(body.message).trim(),
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      const db = await getDb();
      await db.collection('rfqs').insertOne(doc);
      return json({ success: true, id: doc.id, message: 'Your RFQ has been received. Our sales team will contact you within 24 business hours.' });
    }

    // POST /api/contact
    if (parts[0] === 'contact') {
      const required = ['name', 'email', 'message'];
      for (const f of required) {
        if (!body[f] || String(body[f]).trim().length === 0) {
          return json({ error: `Field '${f}' is required` }, 400);
        }
      }
      const doc = {
        id: uuidv4(), type: 'contact',
        name: String(body.name).trim(),
        email: String(body.email).trim().toLowerCase(),
        phone: String(body.phone || '').trim(),
        subject: String(body.subject || 'General Enquiry').trim(),
        message: String(body.message).trim(),
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      const db = await getDb();
      await db.collection('contacts').insertOne(doc);
      return json({ success: true, id: doc.id, message: 'Thank you for reaching out. We\'ll respond shortly.' });
    }

    // POST /api/admin/login
    if (parts[0] === 'admin' && parts[1] === 'login') {
      if (body.password === process.env.ADMIN_PASSWORD) {
        return json({ success: true, token: process.env.ADMIN_PASSWORD });
      }
      return json({ error: 'Invalid credentials' }, 401);
    }

    return json({ error: 'Not found' }, 404);
  } catch (e) {
    console.error('API POST error:', e);
    return json({ error: e.message || 'Server error' }, 500);
  }
}

export async function PUT(request) {
  try {
    const parts = getPath(request);
    if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);

    // PUT /api/admin/pricing-config  { discounts: { ABB: 0.7, ... } }
    if (parts[0] === 'admin' && parts[1] === 'pricing-config') {
      const body = await request.json();
      const saved = await saveDiscountOverrides(body.discounts || {});
      const effective = await getEffectiveDiscounts();
      return json({ success: true, overrides: saved, effective });
    }

    return json({ error: 'Not found' }, 404);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}

export async function PATCH(request) {
  try {
    const parts = getPath(request);
    if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);

    // PATCH /api/admin/enquiries/:type/:id { status }
    if (parts[0] === 'admin' && parts[1] === 'enquiries' && parts[2] && parts[3]) {
      const type = parts[2];
      const id = parts[3];
      const body = await request.json();
      const col = type === 'rfq' ? 'rfqs' : 'contacts';
      const db = await getDb();
      await db.collection(col).updateOne({ id }, { $set: { status: body.status || 'reviewed' } });
      return json({ success: true });
    }
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
