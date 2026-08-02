'use client';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { UploadCloud, FileSpreadsheet, Save, Percent, RefreshCw, Loader2, Info } from 'lucide-react';

const fmtBytes = (b) => {
  if (!b) return '';
  if (b < 1024) return b + ' B';
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1024 / 1024).toFixed(2) + ' MB';
};

export default function PricelistPanel({ token }) {
  const [meta, setMeta] = useState(null);
  const [filters, setFilters] = useState(null);
  const [discounts, setDiscounts] = useState({});
  const [defaults, setDefaults] = useState({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingDiscounts, setSavingDiscounts] = useState(false);
  const [newBrand, setNewBrand] = useState('');
  const [newDiscount, setNewDiscount] = useState('');
  const fileInputRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const [pl, cfg] = await Promise.all([
        fetch('/api/admin/pricelist', { headers: { 'x-admin-password': token } }).then(r => r.json()),
        fetch('/api/admin/pricing-config', { headers: { 'x-admin-password': token } }).then(r => r.json()),
      ]);
      setMeta(pl.meta || {});
      setFilters(pl.filters || {});
      setDefaults(cfg.defaults || {});
      // Merge defaults + overrides so we render every configured brand
      setDiscounts({ ...(cfg.defaults || {}), ...(cfg.overrides || {}) });
    } catch (e) {
      toast.error('Failed to load price list');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [token]);

  const uploadFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/pricelist/upload', {
        method: 'POST',
        headers: { 'x-admin-password': token },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      toast.success(`Uploaded ${data.meta?.motorCount || 0} motors`);
      await load();
    } catch (e) { toast.error(e.message); }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const saveDiscounts = async () => {
    setSavingDiscounts(true);
    try {
      // Only send brands that differ from defaults OR are brand-new (not in defaults)
      const payload = {};
      for (const [k, v] of Object.entries(discounts)) {
        const n = Number(v);
        if (!Number.isFinite(n)) continue;
        payload[k] = n;
      }
      const res = await fetch('/api/admin/pricing-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': token },
        body: JSON.stringify({ discounts: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      toast.success('Pricing config updated');
      await load();
    } catch (e) { toast.error(e.message); }
    finally { setSavingDiscounts(false); }
  };

  const addBrand = () => {
    const b = newBrand.trim();
    const d = Number(newDiscount);
    if (!b) { toast.error('Enter a brand name'); return; }
    if (!Number.isFinite(d) || d < 0 || d > 1) { toast.error('Discount must be between 0 and 1 (e.g. 0.7 = 70%)'); return; }
    setDiscounts(x => ({ ...x, [b]: d }));
    setNewBrand(''); setNewDiscount('');
  };

  const removeBrand = (b) => {
    // A default brand can't be removed – it will fall back to default. Non-default brands are removed.
    setDiscounts(x => {
      const next = { ...x };
      delete next[b];
      // If it's a default, restore the default so the user sees it
      if (defaults[b] != null) next[b] = defaults[b];
      return next;
    });
  };

  if (loading) {
    return <div className="py-24 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-amber-500" /></div>;
  }

  return (
    <div className="space-y-8">
      {/* Current file */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="font-display font-bold text-lg">Current Master Price List</div>
              <div className="text-xs text-slate-500">This is what customers download &amp; the source of all selling prices</div>
            </div>
          </div>
          <button onClick={load} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700"><RefreshCw className="w-4 h-4" /></button>
        </div>

        {meta?.exists ? (
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">File</div>
              <div className="mt-1 text-sm font-mono text-slate-100 truncate">{meta.filename}</div>
              <div className="mt-1 text-xs text-slate-500">{fmtBytes(meta.sizeBytes)}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Uploaded</div>
              <div className="mt-1 text-sm font-semibold text-slate-100">{new Date(meta.uploadedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
              <div className="mt-1 text-xs text-slate-500">{new Date(meta.uploadedAt).toLocaleTimeString('en-IN')}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Total Motors</div>
              <div className="mt-1 font-display font-bold text-2xl text-amber-400">{meta.motorCount || 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Brands</div>
              <div className="mt-1 text-sm text-slate-100 space-y-0.5">
                {Object.entries(meta.brandCounts || {}).map(([b, c]) => (
                  <div key={b} className="flex justify-between"><span>{b}</span><span className="text-slate-500">{c}</span></div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-slate-400 text-sm">No price list uploaded yet.</div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <a href="/api/pricelist/download" download className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-semibold border border-slate-700">
            Download current Excel
          </a>
          <a href="/motors" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-semibold border border-slate-700">
            View public motor catalogue →
          </a>
        </div>
      </div>

      {/* Upload */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <UploadCloud className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="font-display font-bold text-lg">Upload new price list</div>
            <div className="text-xs text-slate-500">Excel (.xlsx / .xls) with columns: Phase, Company, Efficiency, Pole, HP, Frame, Price, EffectiveFrom, EffectiveTo</div>
          </div>
        </div>

        <div
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) uploadFile(f); }}
          className="p-8 rounded-xl border-2 border-dashed border-slate-700 hover:border-amber-500/50 text-center transition-colors"
        >
          {uploading ? (
            <div className="flex items-center justify-center gap-2 text-slate-300">
              <Loader2 className="w-5 h-5 animate-spin" /> Uploading & parsing…
            </div>
          ) : (
            <>
              <UploadCloud className="w-10 h-10 text-slate-500 mx-auto mb-3" />
              <div className="text-slate-300">Drag &amp; drop your Excel here, or</div>
              <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={e => uploadFile(e.target.files?.[0])} className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm">
                Choose file
              </button>
              <div className="mt-3 text-xs text-slate-500">Overwrites the current file. Selling prices update everywhere on the site immediately.</div>
            </>
          )}
        </div>
      </div>

      {/* Discount config */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <Percent className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="font-display font-bold text-lg">Brand discount configuration</div>
            <div className="text-xs text-slate-500">Selling Price = List Price × factor. e.g. 0.70 = 70% (30% discount off list). &ldquo;Others&rdquo; default = 1.00</div>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-950/60 text-left text-xs uppercase tracking-widest text-slate-500">
                <th className="px-4 py-3 font-semibold">Brand</th>
                <th className="px-4 py-3 font-semibold">Factor</th>
                <th className="px-4 py-3 font-semibold">Discount %</th>
                <th className="px-4 py-3 font-semibold">Default</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(discounts).sort().map(([brand, factor]) => {
                const def = defaults[brand];
                const isDefault = def != null && Number(def) === Number(factor);
                return (
                  <tr key={brand} className="border-t border-slate-800">
                    <td className="px-4 py-3 font-medium text-slate-100">{brand}</td>
                    <td className="px-4 py-3">
                      <input type="number" step="0.01" min="0" max="1" value={factor} onChange={e => setDiscounts(x => ({ ...x, [brand]: e.target.value }))} className="w-24 px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-amber-500" />
                    </td>
                    <td className="px-4 py-3 text-slate-400">{Number.isFinite(Number(factor)) ? `${Math.round(Number(factor) * 100)}% of list` : '—'}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {def != null ? (isDefault ? <span className="text-emerald-400">default</span> : <>overrides <span className="font-mono">{def}</span></>) : <span className="text-amber-400">custom</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {def != null ? (
                        !isDefault && <button onClick={() => setDiscounts(x => ({ ...x, [brand]: def }))} className="text-xs text-slate-400 hover:text-amber-400">Reset</button>
                      ) : (
                        <button onClick={() => removeBrand(brand)} className="text-xs text-slate-400 hover:text-red-400">Remove</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid md:grid-cols-[1fr_1fr_auto] gap-3">
          <input placeholder="Add brand (e.g. Havells)" value={newBrand} onChange={e => setNewBrand(e.target.value)} className="px-3 py-2 rounded-md bg-slate-950 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500" />
          <input placeholder="Factor (e.g. 0.65)" value={newDiscount} onChange={e => setNewDiscount(e.target.value)} className="px-3 py-2 rounded-md bg-slate-950 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500" />
          <button onClick={addBrand} className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold">Add brand</button>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2 text-xs text-slate-500">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Changes apply site-wide instantly. List (MRP) prices are never displayed.</span>
          </div>
          <button onClick={saveDiscounts} disabled={savingDiscounts} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold disabled:opacity-60">
            {savingDiscounts ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
