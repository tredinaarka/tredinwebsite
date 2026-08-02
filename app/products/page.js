import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package, Zap } from 'lucide-react';
import SiteNav from '@/components/site-nav';
import SiteFooter from '@/components/site-footer';
import { PRODUCTS } from '@/lib/products';

export const metadata = {
  title: 'Industrial Products – Blowers, Fans, Motors, Valves & Furnaces | TRED.in',
  description: 'Explore TRED\'s full industrial product catalogue: centrifugal blowers, axial flow fans, electrical motors, rotary air lock valves, rotary furnaces and custom equipment.',
};

export default function ProductsPage() {
  return (
    <main className="relative overflow-x-hidden">
      <SiteNav />
      <section className="pt-36 pb-16 relative">
        <div className="absolute inset-0 grid-pattern opacity-30 pointer-events-none" />
        <div className="absolute inset-0 gradient-radial pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-widest">
            <Package className="w-3 h-3" /> Product Portfolio
          </div>
          <h1 className="mt-6 font-display text-5xl md:text-6xl font-bold leading-[1.05] max-w-4xl">Six product lines built to survive the world&apos;s toughest environments.</h1>
          <p className="mt-6 text-lg text-slate-400 max-w-3xl">Every TRED product is engineered for continuous industrial duty — rigorously tested, precision-manufactured, and backed by decades of application experience.</p>
        </div>
      </section>

      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-6">
          {PRODUCTS.map((p, i) => (
            <Link key={p.slug} href={`/products/${p.slug}`} className="group grid md:grid-cols-2 gap-0 rounded-2xl overflow-hidden bg-slate-900/60 border border-slate-800 hover-lift">
              <div className={`relative aspect-[4/3] md:aspect-auto md:min-h-[360px] ${i % 2 === 1 ? 'md:order-2' : ''}`}>
                <Image src={p.heroImage} alt={p.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 to-transparent" />
              </div>
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <div className="text-xs text-amber-400 font-semibold uppercase tracking-widest">Range 0{i + 1}</div>
                <div className="mt-3 font-display font-bold text-3xl md:text-4xl group-hover:text-amber-500 transition-colors">{p.name}</div>
                <div className="mt-2 text-amber-500/80">{p.tagline}</div>
                <p className="mt-5 text-slate-400 leading-relaxed">{p.shortDescription}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {p.applications.slice(0, 4).map(a => (
                    <span key={a} className="text-xs px-2.5 py-1 rounded-md bg-slate-800/70 border border-slate-700 text-slate-300">{a}</span>
                  ))}
                </div>
                <div className="mt-7 flex items-center gap-4">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-slate-100 group-hover:text-amber-500">
                    View specifications <ArrowRight className="w-4 h-4" />
                  </div>
                  {p.slug === 'electrical-motors' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest">
                      <Zap className="w-3 h-3" /> Live Pricing
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
