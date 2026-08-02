import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/mongodb';
import { PRODUCTS } from '@/lib/products';
import { saveUploadedMotorPricing } from '@/lib/pricing/engine';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-password',
};

const PRICE_LIST_FILE = path.join(process.cwd(), 'data', 'motor-pricing.xlsx');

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

export async function GET(request) {
  try {
    const parts = getPath(request);

    // GET /api - health
    if (parts.length === 0) {
      return json({ status: 'ok', service: 'TRED.in API', version: '1.0.0' });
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

    if (parts[0] === 'admin' && parts[1] === 'pricing' && parts[2] === 'latest-price-list') {
      if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
      try {
        const buffer = await fs.readFile(PRICE_LIST_FILE);
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            ...cors,
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': 'attachment; filename="motor-pricing.xlsx"',
            'Cache-Control': 'no-store',
          },
        });
      } catch {
        return json({ error: 'Price list not found' }, 404);
      }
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

    return json({ error: 'Not found' }, 404);
  } catch (e) {
    console.error('API GET error:', e);
    return json({ error: e.message || 'Server error' }, 500);
  }
}

export async function POST(request) {
  try {
    const parts = getPath(request);
    const contentType = request.headers.get('content-type') || '';

    if (parts[0] === 'admin' && parts[1] === 'pricing' && parts[2] === 'upload') {
      if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);
      const formData = await request.formData();
      const file = formData.get('file');
      if (!(file instanceof File)) {
        return json({ error: 'A valid Excel file is required' }, 400);
      }

      const result = await saveUploadedMotorPricing(file);
      return json({ success: true, ...result, message: 'Motor pricing list uploaded successfully.' });
    }

    const body = contentType.includes('application/json') ? await request.json() : {};

    // POST /api/rfq - submit Request for Quotation
    if (parts[0] === 'rfq') {
      const required = ['name', 'email', 'company', 'product', 'message'];
      for (const f of required) {
        if (!body[f] || String(body[f]).trim().length === 0) {
          return json({ error: `Field '${f}' is required` }, 400);
        }
      }
      const doc = {
        id: uuidv4(),
        type: 'rfq',
        name: String(body.name).trim(),
        email: String(body.email).trim().toLowerCase(),
        phone: String(body.phone || '').trim(),
        company: String(body.company).trim(),
        country: String(body.country || 'India').trim(),
        product: String(body.product).trim(),
        pricingType: String(body.pricingType || 'Dealer Pricing').trim(),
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
        id: uuidv4(),
        type: 'contact',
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

export async function PATCH(request) {
  try {
    const parts = getPath(request);
    if (!checkAdmin(request)) return json({ error: 'Unauthorized' }, 401);

    // PATCH /api/admin/enquiries/:type/:id  { status }
    if (parts[0] === 'admin' && parts[1] === 'enquiries' && parts[2] && parts[3]) {
      const type = parts[2]; // rfq or contact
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
