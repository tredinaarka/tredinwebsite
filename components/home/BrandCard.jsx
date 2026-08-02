import Image from 'next/image';
import { ShieldCheck, Star } from 'lucide-react';

export default function BrandCard({ name, description, badge, image }) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-[0_10px_40px_-28px_rgba(15,23,42,0.9)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-400">{badge}</div>
          <div className="mt-3 text-xl font-semibold text-white">{name}</div>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" /> Verified
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 text-amber-300">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} className="h-4 w-4 fill-current" />
        ))}
      </div>

      <div className="mt-4 text-sm leading-6 text-slate-400">{description}</div>

      {image ? (
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-800">
          <div className="relative h-28 w-full">
            <Image src={image} alt={name} fill sizes="100vw" className="object-cover" />
          </div>
        </div>
      ) : null}
    </article>
  );
}
