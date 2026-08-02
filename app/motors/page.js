'use client';
import { useEffect, useMemo, useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal, Package, Zap, Gauge, ChevronRight, Download, MessageSquare, X, Loader2 } from 'lucide-react';
import SiteNav from '@/components/site-nav';
import SiteFooter from '@/components/site-footer';
import PriceListBlock from '@/components/price-list-block';
import { formatINR } from '@/lib/format';

const BRAND_COLORS = {
  ABB: 'from-red-500/20 to-red-600/10 border-red-500/30 text-red-300',
  Siemens: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30 text-cyan-300',
  CG: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-300',
};

const FiltersPanel = ({ filters, brand, setBrand, efficiency, setEfficiency, pole, setPole, hpMin, setHpMin, hpMax, setHpMax, activeFilterCount, clearAll }) => (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-3">Brand</div>
        <div className="flex flex-wrap gap-2">
          {(filters?.brands || []).map(b => (
            <button key={b} onClick={() => setBrand(brand === b ? '' : b)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${brand === b ? 'bg-amber-500 border-amber-500 text-slate-950' : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-amber-500/40'}`}>{b}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-3">Efficiency</div>
        <div className="flex flex-wrap gap-2">
          {(filters?.efficiencies || []).map(e => (
            <button key={e} onClick={() => setEfficiency(efficiency === e ? '' : e)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${efficiency === e ? 'bg-amber-500 border-amber-500 text-slate-950' : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-amber-500/40'}`}>{e}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-3">Poles</div>
        <div className="flex flex-wrap gap-2">
          {(filters?.poles || []).map(p => (
            <button key={p} onClick={() => setPole(pole === p ? '' : p)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${pole === p ? 'bg-amber-500 border-amber-500 text-slate-950' : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-amber-500/40'}`}>{p}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-3">HP Range</div>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" step="0.01" placeholder={filters?.hpMin ?? 'Min'} value={hpMin} onChange={e => setHpMin(e.target.value)} className="px-3 py-2 rounded-md bg-slate-900/60 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500/50" />
          <input type="number" step="0.01" placeholder={filters?.hpMax ?? 'Max'} value={hpMax} onChange={e => setHpMax(e.target.value)} className="px-3 py-2 rounded-md bg-slate-900/60 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500/50" />
        </div>
      </div>
      {activeFilterCount > 0 && (
        <button onClick={clearAll} className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"><X className="w-3.5 h-3.5" /> Clear all filters</button>
      )}
    </div>
  );

function MotorCard({ m }) {
  const brandCls = BRAND_COLORS[m.brand] || 'from-slate-700/40 to-slate-800/40 border-slate-700 text-slate-300';
  return (
    <Link href={`/motors/${m.id}`} className="group block rounded-2xl overflow-hidden bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 transition-all hover-lift">
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-gradient-to-br border ${brandCls}`}>{m.brand}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{m.efficiency}</span>
        </div>
        <div className="font-display font-bold text-lg leading-tight group-hover:text-amber-400 transition-colors">{m.frame}</div>
        <div className="mt-1 text-xs text-slate-500">{m.phase} • {m.pole} • {m.hp} HP</div>

        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-slate-500">Indicative price</div>
            <div className="font-display font-bold text-xl text-amber-400 mt-0.5">{formatINR(m.sellingPrice)}</div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400 group-hover:text-amber-400">Details <ChevronRight className="w-3.5 h-3.5" /></span>
        </div>
      </div>
    </Link>
  );
}

export default function MotorsPage() {
  const [filters, setFilters] = useState(null);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState('');
  const [brand, setBrand] = useState('');
  const [efficiency, setEfficiency] = useState('');
  const [pole, setPole] = useState('');
  const [hpMin, setHpMin] = useState('');
  const [hpMax, setHpMax] = useState('');
  const [sort, setSort] = useState('brand-asc');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const limit = 24;

  useEffect(() => {
    fetch('/api/motors/filters').then(r => r.json()).then(d => setFilters(d.filters || {}));
  }, []);

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p), limit: String(limit), sort });
      if (q) params.set('q', q);
      if (brand) params.set('brand', brand);
      if (efficiency) params.set('efficiency', efficiency);
      if (pole) params.set('pole', pole);
      if (hpMin) params.set('hp_min', hpMin);
      if (hpMax) params.set('hp_max', hpMax);
      const r = await fetch('/api/motors?' + params.toString());
      const d = await r.json();
      setItems(d.items || []);
      setTotal(d.total || 0);
      setPages(d.pages || 1);
      setPage(d.page || p);
    } finally { setLoading(false); }
  }, [q, brand, efficiency, pole, hpMin, hpMax, sort]);

  useEffect(() => {
    const t = setTimeout(() => load(1), 250);
    return () => clearTimeout(t);
  }, [load]);

  const activeFilterCount = useMemo(() => [brand, efficiency, pole, hpMin, hpMax, q].filter(Boolean).length, [brand, efficiency, pole, hpMin, hpMax, q]);
  const clearAll = () => { setQ(''); setBrand(''); setEfficiency(''); setPole(''); setHpMin(''); setHpMax(''); };

  const filterProps = { filters, brand, setBrand, efficiency, setEfficiency, pole, setPole, hpMin, setHpMin, hpMax, setHpMax, activeFilterCount, clearAll };

  return (
    <main className="relative overflow-x-hidden">
      <SiteNav />
      <section className="pt-32 pb-10 relative">
        <div className="absolute inset-0 grid-pattern opacity-30 pointer-events-none" />
        <div className="absolute inset-0 gradient-radial pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-widest">
            <Zap className="w-3 h-3" /> Motor Price List
          </div>
          <div className="mt-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] max-w-3xl">Browse {filters ? filters.total : ''} industrial motors <span className="text-gradient">— live pricing.</span></h1>
              <p className="mt-4 text-lg text-slate-400 max-w-2xl">ABB, Siemens and CG three-phase motors across IE2, IE3 and IE4 efficiency classes. All prices in Indian rupee, updated automatically from our master price list.</p>
            </div>
            <div className="flex gap-2">
              <a href="/api/pricelist/download" download className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-all hover:shadow-lg hover:shadow-amber-500/30"><Download className="w-4 h-4" /> Download Excel</a>
              <Link href="/#rfq" className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700 font-semibold text-sm transition-all"><MessageSquare className="w-4 h-4" /> Contact for pricing</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="mb-6 flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by frame (e.g. 100L, ND80, 71MA6)…" className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700 focus:border-amber-500 outline-none text-slate-100 placeholder:text-slate-500" />
            </div>
            <select value={sort} onChange={e => setSort(e.target.value)} className="px-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700 text-sm text-slate-100 outline-none focus:border-amber-500">
              <option value="brand-asc">Brand: A–Z</option>
              <option value="hp-asc">HP: Low → High</option>
              <option value="hp-desc">HP: High → Low</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
            </select>
            <button onClick={() => setShowMobileFilters(true)} className="lg:hidden inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700 text-sm font-semibold">
              <SlidersHorizontal className="w-4 h-4" /> Filters {activeFilterCount > 0 && <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-bold">{activeFilterCount}</span>}
            </button>
          </div>

          <div className="grid lg:grid-cols-[260px_1fr] gap-8">
            <aside className="hidden lg:block sticky top-24 h-fit p-5 rounded-2xl bg-slate-900/40 border border-slate-800">
              <div className="flex items-center justify-between mb-5">
                <div className="font-display font-bold text-lg">Filters</div>
                <SlidersHorizontal className="w-4 h-4 text-slate-500" />
              </div>
              <FiltersPanel {...filterProps} />
            </aside>

            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-slate-400">{loading ? 'Loading…' : `${total} motors found`}{activeFilterCount > 0 && !loading && ' (filtered)'}</div>
                <div className="text-xs text-slate-500">Page {page} of {pages}</div>
              </div>

              {loading && items.length === 0 ? (
                <div className="py-24 flex items-center justify-center text-slate-500"><Loader2 className="w-6 h-6 animate-spin" /></div>
              ) : items.length === 0 ? (
                <div className="p-12 rounded-2xl border border-dashed border-slate-800 text-center">
                  <Package className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <div className="font-display font-bold text-lg">No motors match your filters</div>
                  <div className="mt-1 text-sm text-slate-400">Try widening your HP range or clearing brand filters.</div>
                  <button onClick={clearAll} className="mt-5 px-4 py-2 rounded-md bg-amber-500 text-slate-950 font-semibold text-sm">Clear filters</button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map(m => <MotorCard key={m.id} m={m} />)}
                </div>
              )}

              {pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button disabled={page <= 1} onClick={() => load(page - 1)} className="px-3 py-2 rounded-md bg-slate-900/60 border border-slate-700 text-sm disabled:opacity-40">Previous</button>
                  <div className="text-sm text-slate-400 px-3">{page} / {pages}</div>
                  <button disabled={page >= pages} onClick={() => load(page + 1)} className="px-3 py-2 rounded-md bg-slate-900/60 border border-slate-700 text-sm disabled:opacity-40">Next</button>
                </div>
              )}

              <div className="mt-12">
                <PriceListBlock productName="Electrical Motors" productSlug="electrical-motors" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {showMobileFilters && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-lg overflow-y-auto" onClick={() => setShowMobileFilters(false)}>
          <div className="min-h-screen p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div className="font-display font-bold text-2xl">Filters</div>
              <button onClick={() => setShowMobileFilters(false)} className="p-2 rounded-lg bg-slate-800"><X className="w-5 h-5" /></button>
            </div>
            <FiltersPanel {...filterProps} />
            <button onClick={() => setShowMobileFilters(false)} className="mt-8 w-full py-3 rounded-lg bg-amber-500 text-slate-950 font-bold">Show {total} motors</button>
          </div>
        </div>
      )}

      <SiteFooter />
    </main>
  );
}
