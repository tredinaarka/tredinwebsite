import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Search, ShieldCheck, Truck, Zap } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-20 md:pt-32 md:pb-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(251,146,60,0.22),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 grid-pattern opacity-25" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-400">
              India’s modern B2B industrial marketplace
            </div>

            <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-white md:text-6xl">
              Engineering supply, <span className="text-gradient">simplified for procurement teams.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
              Discover verified industrial products, compare trusted manufacturers, and request precise quotations for your plant, project, or maintenance program.
            </p>

            <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/75 p-3 shadow-2xl shadow-slate-950/50">
              <div className="flex flex-col gap-3 md:flex-row">
                <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-300">
                  <Search className="h-4 w-4 text-amber-400" />
                  <input
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                    placeholder="Search blowers, motors, fans, valves..."
                  />
                </div>
                <Link href="/products" className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400">
                  Engineering search <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
              {['Verified Suppliers', 'Custom Engineering', 'Bulk Procurement', 'Fast RFQ'].map((item) => (
                <div key={item} className="rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1.5">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-[28px] border border-slate-800 bg-slate-900/70 shadow-[0_40px_80px_-32px_rgba(251,146,60,0.35)]">
              <Image
                src="https://images.unsplash.com/photo-1511454493857-0a29f2c023c7?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Industrial procurement dashboard"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />
            </div>

            <div className="absolute -bottom-5 left-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 backdrop-blur md:left-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Trusted</div>
                  <div className="text-sm font-semibold text-white">Verified supplier network</div>
                </div>
              </div>
            </div>

            <div className="absolute -right-3 top-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 backdrop-blur md:-right-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Delivery</div>
                  <div className="text-sm font-semibold text-white">Pan-India sourcing</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            { icon: Zap, title: 'Rapid quote matching', body: 'Find the right spec, supplier, and cost profile in one workflow.' },
            { icon: ShieldCheck, title: 'Technical trust', body: 'Specialist support for engineering, compliance and installation requirements.' },
            { icon: Truck, title: 'Operational readiness', body: 'Streamline procurement from shortlist to dispatch with direct buyer support.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/55 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-3 text-base font-semibold text-white">{item.title}</div>
                <div className="mt-2 text-sm leading-6 text-slate-400">{item.body}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}