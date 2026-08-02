import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function ProductCategoryCard({ icon: Icon, name, description, count, href = '#' }) {
  return (
    <Link href={href} className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-[0_20px_60px_-32px_rgba(251,146,60,0.55)]">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
          <Icon className="h-5 w-5" />
        </div>
        <ArrowUpRight className="h-4 w-4 text-slate-500 transition-colors group-hover:text-amber-400" />
      </div>
      <div className="mt-5 text-lg font-semibold text-white">{name}</div>
      <div className="mt-2 text-sm leading-6 text-slate-400">{description}</div>
      <div className="mt-4 inline-flex rounded-full bg-slate-950/70 px-3 py-1 text-xs font-medium text-slate-300">
        {count} SKUs
      </div>
    </Link>
  );
}
