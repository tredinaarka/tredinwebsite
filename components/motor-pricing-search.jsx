'use client';

import { useMemo, useState } from 'react';
import { Search, Download, PhoneCall, SlidersHorizontal } from 'lucide-react';
import { formatIndianCurrency } from '@/lib/pricing/config';

const emptyFilters = {
  brand: '',
  hp: '',
  kw: '',
  pole: '',
  frame: '',
  phase: '',
  efficiency: '',
  mounting: '',
  voltage: '',
  frequency: '',
};

export default function MotorPricingSearch({ rows, priceListUrl, productName }) {
  const [filters, setFilters] = useState(emptyFilters);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matches = Object.entries(filters).every(([field, value]) => {
        if (!value) return true;
        return String(row[field] || '').toLowerCase().includes(String(value).toLowerCase());
      });

      return matches;
    });
  }, [filters, rows]);

  return (
    <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="font-display text-2xl font-bold">Motor Pricing Engine</div>
          <p className="mt-1 text-sm text-slate-400">Search by brand, HP, kW, pole, frame, phase, efficiency, mounting, voltage and frequency.</p>
        </div>
        {priceListUrl ? (
          <a href={priceListUrl} className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400">
            <Download className="h-4 w-4" /> Download Latest Price List (Excel)
          </a>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-700 px-4 py-2 text-sm text-slate-500">Upload a price list in admin to enable live downloads.</div>
        )}
      </div>

      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
          <SlidersHorizontal className="h-4 w-4 text-amber-500" /> Search Filters
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {Object.entries(emptyFilters).map(([field, value]) => (
            <label key={field} className="text-sm text-slate-400">
              <span className="mb-1 block capitalize text-slate-300">{field}</span>
              <input
                value={filters[field]}
                onChange={(event) => setFilters((current) => ({ ...current, [field]: event.target.value }))}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none transition focus:border-amber-500"
                placeholder={field}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {filteredRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/40 p-6 text-center text-slate-400">
            No motors matched the current filters.
          </div>
        ) : (
          filteredRows.map((row, index) => (
            <div key={`${row.brand}-${row.model}-${index}`} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-amber-400">{row.brand}</div>
                  <div className="mt-1 font-display text-xl font-bold text-white">{row.model}</div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
                    {row.hp && <span className="rounded-md border border-slate-700 px-2 py-1">HP: {row.hp}</span>}
                    {row.kw && <span className="rounded-md border border-slate-700 px-2 py-1">kW: {row.kw}</span>}
                    {row.pole && <span className="rounded-md border border-slate-700 px-2 py-1">Pole: {row.pole}</span>}
                    {row.frame && <span className="rounded-md border border-slate-700 px-2 py-1">Frame: {row.frame}</span>}
                    {row.phase && <span className="rounded-md border border-slate-700 px-2 py-1">Phase: {row.phase}</span>}
                    {row.efficiency && <span className="rounded-md border border-slate-700 px-2 py-1">Efficiency: {row.efficiency}</span>}
                    {row.mounting && <span className="rounded-md border border-slate-700 px-2 py-1">Mounting: {row.mounting}</span>}
                    {row.voltage && <span className="rounded-md border border-slate-700 px-2 py-1">Voltage: {row.voltage}</span>}
                    {row.frequency && <span className="rounded-md border border-slate-700 px-2 py-1">Frequency: {row.frequency}</span>}
                  </div>
                </div>
                <div className="flex flex-col items-start gap-3 lg:items-end">
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Online Price</div>
                    <div className="font-display text-2xl font-bold text-amber-400">{formatIndianCurrency(row.onlinePrice)}</div>
                  </div>
                  <a href="#enquire" className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700">
                    <PhoneCall className="h-4 w-4" /> Contact for Pricing
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
