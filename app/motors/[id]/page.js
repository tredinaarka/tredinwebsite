'use client';
import { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Zap, Gauge, Cog, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import SiteNav from '@/components/site-nav';
import SiteFooter from '@/components/site-footer';
import PriceListBlock from '@/components/price-list-block';
import { formatINR } from '@/lib/format';

const BRAND_COLORS = {
  ABB: 'from-red-500/20 to-red-600/10 border-red-500/30 text-red-300',
  Siemens: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30 text-cyan-300',
  CG: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-300',
};

export default function MotorDetail() {
  const { id } = useParams();
  const [motor, setMotor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundFlag, setNotFoundFlag] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/motors/${id}`)
      .then(async r => {
        if (r.status === 404) { setNotFoundFlag(true); return null; }
        const d = await r.json();
        return d.motor;
      })
      .then(m => setMotor(m))
      .catch(() => setNotFoundFlag(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </main>
    );
  }
  if (notFoundFlag || !motor) {
    return (
      <main className="min-h-screen">
        <SiteNav />
        <div className="pt-40 pb-20 max-w-3xl mx-auto px-6 text-center">
          <div className="font-display text-4xl font-bold">Motor not found</div>
          <p className="mt-3 text-slate-400">The motor you&apos;re looking for is not in our current price list.</p>
          <Link href="/motors" className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold"><ArrowLeft className="w-4 h-4" /> Back to motor list</Link>
        </div>
        <SiteFooter />
      </main>
    );
  }

  const brandCls = BRAND_COLORS[motor.brand] || 'from-slate-700/40 to-slate-800/40 border-slate-700 text-slate-300';
  const motorRef = `${motor.brand} • ${motor.efficiency} • ${motor.pole} • ${motor.hp} HP • Frame ${motor.frame}`;

  const specs = [
    { label: 'Brand', value: motor.brand, icon: ShieldCheck },
    { label: 'Efficiency Class', value: motor.efficiency, icon: Zap },
    { label: 'Poles', value: motor.pole, icon: Cog },
    { label: 'Power Rating', value: `${motor.hp} HP`, icon: Gauge },
    { label: 'Frame Size', value: motor.frame, icon: Cog },
    { label: 'Phase', value: motor.phase, icon: Zap },
  ];

  const features = [
    `${motor.efficiency} premium efficiency class — meets latest BEE/BIS energy norms`,
    `${motor.pole === '2P' ? '2-pole ~2900 RPM' : motor.pole === '4P' ? '4-pole ~1440 RPM' : motor.pole === '6P' ? '6-pole ~960 RPM' : '8-pole ~720 RPM'} synchronous speed`,
    `Frame ${motor.frame} — standard IEC mounting dimensions (B3/B5/B14 available)`,
    'Class F insulation, Class B temperature rise, IP55 protection standard',
    'TEFC cooling, cast iron / aluminum housing depending on frame',
    'VFD compatible; suitable for continuous S1 duty',
  ];

  return (
    <main className="relative overflow-x-hidden">
      <SiteNav />

      <section className="pt-32 pb-12 relative">
        <div className="absolute inset-0 gradient-radial pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <Link href="/motors" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-amber-500">
            <ArrowLeft className="w-4 h-4" /> All motors
          </Link>

          <div className="grid lg:grid-cols-2 gap-12 mt-8 items-start">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-gradient-to-br border ${brandCls}`}>{motor.brand}</span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 border border-amber-500/20 text-amber-400">{motor.efficiency}</span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-800 border border-slate-700 text-slate-300">{motor.pole}</span>
              </div>
              <h1 className="mt-5 font-display text-4xl md:text-5xl font-bold leading-[1.05]">{motor.brand} <span className="text-gradient">{motor.frame}</span></h1>
              <p className="mt-3 text-lg text-slate-300">Three-phase induction motor • {motor.hp} HP • {motor.pole} • Frame {motor.frame}</p>

              <div className="mt-8 p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-widest text-slate-500">Indicative price</div>
                <div className="font-display font-bold text-4xl text-amber-400 mt-1">{formatINR(motor.sellingPrice)}</div>
                <div className="mt-1 text-xs text-slate-500">Indian rupee, rounded to nearest ₹1. Contact us for dealer / project / OEM pricing.</div>
              </div>

              <div className="mt-6">
                <PriceListBlock productName="Electrical Motors" productSlug="electrical-motors" motorRef={motorRef} />
              </div>
            </div>

            <div>
              <div className="rounded-2xl overflow-hidden border border-slate-800">
                <div className="aspect-[4/3] relative bg-gradient-to-br from-slate-900 to-slate-950">
                  <Image src="https://images.unsplash.com/photo-1516619903073-325e29fee2fd?crop=entropy&cs=srgb&fm=jpg&q=85" alt={`${motor.brand} ${motor.frame} motor`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                </div>
                <div className="p-5 border-t border-slate-800">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {specs.map(s => (
                      <div key={s.label} className="flex items-start gap-2">
                        <s.icon className="w-4 h-4 text-amber-500/80 mt-0.5" />
                        <div>
                          <div className="text-[10px] uppercase tracking-widest text-slate-500">{s.label}</div>
                          <div className="text-sm font-semibold text-slate-100">{s.value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display text-3xl font-bold">Key Features</h2>
            <div className="mt-6 space-y-3">
              {features.map(f => (
                <div key={f} className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /></div>
                  <div className="text-slate-200">{f}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold">Ready for your project?</h2>
            <p className="mt-3 text-slate-400">Send us your requirements &mdash; quantity, mounting type (B3/B5/B14), voltage and delivery location. We&apos;ll respond with a technically-validated quote and lead time within one business day.</p>
            <div className="mt-6 rounded-2xl bg-slate-900/60 border border-slate-800 p-6">
              <div className="text-[10px] uppercase tracking-widest text-amber-400 font-semibold">Motor reference</div>
              <div className="mt-1 font-mono text-sm text-slate-100">{motorRef}</div>
              <div className="mt-4 text-xs text-slate-400">Use the buttons in the pricing panel above to request project pricing. This reference will be attached to your enquiry automatically.</div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
