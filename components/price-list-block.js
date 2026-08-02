'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, MessageSquare, FileSpreadsheet, TrendingUp, Loader2 } from 'lucide-react';

/**
 * Universal "Latest Price List" block that replaces the old Datasheet button
 * on every product-detail page. Pulls current file metadata from the API.
 *
 * Props:
 *   productName      – used for RFQ prefill (?product=)
 *   motorRef         – optional (e.g. "ABB • IE3 • 4P • 5.5HP • 100L") for /motors detail pages
 *   productSlug      – used to route Contact for Pricing to the correct RFQ context
 */
export default function PriceListBlock({ productName = '', motorRef = '', productSlug = '' }) {
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/pricelist/meta')
      .then(r => r.json())
      .then(d => { if (!cancelled) setMeta(d.meta || {}); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const fmtDate = (iso) => {
    if (!iso) return '';
    try { return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return ''; }
  };

  const rfqQuery = new URLSearchParams();
  if (productName) rfqQuery.set('product', productName);
  if (motorRef) rfqQuery.set('motor', motorRef);
  if (productSlug) rfqQuery.set('slug', productSlug);
  const rfqHref = `/#rfq${rfqQuery.toString() ? '?' + rfqQuery.toString() : ''}`;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-amber-500/20 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950/90 shadow-xl">
      <div className="absolute inset-0 grid-pattern opacity-20 pointer-events-none" />
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative p-6 md:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="text-[11px] tracking-[0.2em] uppercase text-amber-400/90 font-semibold">Latest Price List</div>
            <div className="font-display font-bold text-xl leading-tight">Motor Price List</div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Updated Automatically
          </span>
          {meta?.uploadedAt && (
            <span className="text-slate-500">• Last updated {fmtDate(meta.uploadedAt)}</span>
          )}
          {meta?.motorCount && (
            <span className="text-slate-500">• {meta.motorCount} motors</span>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <a
            href="/api/pricelist/download"
            download
            className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all hover:shadow-xl hover:shadow-amber-500/30 ${loading ? 'opacity-60 pointer-events-none' : ''}`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download Excel Price List
          </a>
          <Link
            href={rfqHref}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 font-semibold transition-all"
          >
            <MessageSquare className="w-4 h-4" /> Contact for Pricing
          </Link>
        </div>

        <div className="mt-5 pt-5 border-t border-slate-800/70">
          <div className="flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed">
            <TrendingUp className="w-4 h-4 text-amber-500/70 shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-300 font-medium">Prices shown are indicative.</span>
              {' '}Contact us for <span className="text-slate-200">dealer pricing</span>, <span className="text-slate-200">project pricing</span>, <span className="text-slate-200">OEM pricing</span> and <span className="text-slate-200">bulk order discounts</span>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
