'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Send, Loader2 } from 'lucide-react';

export default function ProductEnquiryForm({ productName }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    country: 'India',
    product: productName,
    pricingType: 'Dealer Pricing',
    quantity: '',
    specifications: '',
    message: '',
  });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/rfq', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      toast.success(data.message || 'RFQ submitted');
      setForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        country: 'India',
        product: productName,
        pricingType: 'Dealer Pricing',
        quantity: '',
        specifications: '',
        message: '',
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full px-4 py-3 rounded-lg bg-slate-950/60 border border-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition-all text-slate-100 placeholder:text-slate-500';

  return (
    <form onSubmit={submit} className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 md:p-8 space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Full Name *</label>
          <input required className={`mt-1.5 ${inputCls}`} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Company *</label>
          <input required className={`mt-1.5 ${inputCls}`} value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Business Email *</label>
          <input required type="email" className={`mt-1.5 ${inputCls}`} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Phone</label>
          <input className={`mt-1.5 ${inputCls}`} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Country</label>
          <input className={`mt-1.5 ${inputCls}`} value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Quantity / Capacity</label>
          <input className={`mt-1.5 ${inputCls}`} value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="e.g., 2 units, 50,000 m³/hr" />
        </div>
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Technical Specifications</label>
        <textarea rows={2} className={`mt-1.5 ${inputCls}`} value={form.specifications} onChange={e => setForm({ ...form, specifications: e.target.value })} placeholder="Airflow, pressure, temperature, material..." />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Request Type *</label>
        <select value={form.pricingType} onChange={e => setForm({ ...form, pricingType: e.target.value })} className={`mt-1.5 ${inputCls}`}>
          <option>Dealer Pricing</option>
          <option>Project Pricing</option>
          <option>Bulk Pricing</option>
        </select>
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Product</label>
        <input readOnly className={`mt-1.5 ${inputCls}`} value={form.product} />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Project Details *</label>
        <textarea required rows={4} className={`mt-1.5 ${inputCls}`} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Describe your application, timeline and any specific requirements..." />
      </div>
      <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all disabled:opacity-60 hover:shadow-xl hover:shadow-amber-500/30">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : <><Send className="w-4 h-4" /> Send Enquiry</>}
      </button>
    </form>
  );
}
