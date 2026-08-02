import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Download, ArrowRight, Package, PhoneCall } from 'lucide-react';
import SiteNav from '@/components/site-nav';
import SiteFooter from '@/components/site-footer';
import ProductEnquiryForm from './enquiry-form';
import MotorPricingSearch from '@/components/motor-pricing-search';
import { PRODUCTS } from '@/lib/products';
import { readMotorPricingRows, getLatestPriceListDownloadPath } from '@/lib/pricing/engine';
import { formatIndianCurrency } from '@/lib/pricing/config';

export async function generateStaticParams() {
  return PRODUCTS.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = PRODUCTS.find(x => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.name} – ${p.tagline} | TRED.in`,
    description: p.shortDescription,
  };
}

export default async function ProductDetail({ params }) {
  const { slug } = await params;
  const product = PRODUCTS.find(p => p.slug === slug);
  if (!product) return notFound();

  const related = PRODUCTS.filter(p => p.slug !== slug).slice(0, 3);
  const pricingRows = await readMotorPricingRows();
  const priceRow = pricingRows[0] || null;
  const priceListUrl = await getLatestPriceListDownloadPath();

  return (
    <main className="relative overflow-x-hidden">
      <SiteNav />

      {/* Product Hero */}
      <section className="pt-32 pb-16 relative">
        <div className="absolute inset-0 gradient-radial pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <Link href="/products" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-amber-500">
            <ArrowLeft className="w-4 h-4" /> All Products
          </Link>

          <div className="grid lg:grid-cols-2 gap-12 mt-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-widest">
                <Package className="w-3 h-3" /> Industrial Product
              </div>
              <h1 className="mt-5 font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05]">{product.name}</h1>
              <p className="mt-3 text-lg text-amber-500">{product.tagline}</p>
              <p className="mt-6 text-slate-300 leading-relaxed">{product.description}</p>

              <div className="mt-8 rounded-2xl border border-amber-500/25 bg-slate-900/70 p-5 shadow-lg shadow-amber-950/20">
                <div className="text-xs uppercase tracking-[0.28em] text-slate-400">Online Price</div>
                <div className="mt-2 font-display text-4xl font-bold text-amber-400">{formatIndianCurrency(priceRow?.onlinePrice || 0)}</div>
                <p className="mt-2 text-sm text-slate-400">Prices are indicative and subject to change without notice.</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#enquire" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold transition-all hover:shadow-xl hover:shadow-amber-500/30">
                  <PhoneCall className="w-4 h-4" /> Contact for Pricing
                </a>
                {priceListUrl ? (
                  <a href={priceListUrl} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700 font-semibold transition-all">
                    <Download className="w-4 h-4" /> Download Latest Price List (Excel)
                  </a>
                ) : (
                  <div className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-800/30 border border-slate-700 text-sm text-slate-400">
                    <Download className="w-4 h-4" /> Upload Excel in admin for live pricing
                  </div>
                )}
              </div>
            </div>

            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
              <Image src={product.heroImage} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" priority />
              <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/60 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Features + Specs */}
      <section className="py-16 md:py-24 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold">Key Features</h2>
            <div className="mt-6 space-y-3">
              {product.features.map(f => (
                <div key={f} className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /></div>
                  <div className="text-slate-200">{f}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold">Technical Specifications</h2>
            <div className="mt-6 rounded-2xl overflow-hidden border border-slate-800">
              <table className="w-full text-sm">
                <tbody>
                  {product.specs.map((s, i) => (
                    <tr key={s.label} className={i % 2 === 0 ? 'bg-slate-900/60' : 'bg-slate-900/30'}>
                      <td className="px-5 py-4 font-medium text-slate-400 w-1/2 border-b border-slate-800">{s.label}</td>
                      <td className="px-5 py-4 text-slate-100 font-semibold border-b border-slate-800">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Applications */}
      <section className="py-16 md:py-24 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <h2 className="font-display text-3xl md:text-4xl font-bold">Applications</h2>
          <p className="mt-3 text-slate-400">Deployed across critical industrial processes worldwide.</p>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
            {product.applications.map(a => (
              <div key={a} className="px-4 py-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-sm text-slate-200 font-medium hover-lift">
                {a}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <MotorPricingSearch rows={pricingRows} priceListUrl={priceListUrl} />
        </div>
      </section>

      {/* Enquiry */}
      <section id="enquire" className="py-16 md:py-24 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl md:text-4xl font-bold">Enquire about <span className="text-gradient">{product.name}</span></h2>
            <p className="mt-3 text-slate-400">Fill in your requirements and our engineers will respond with a technical proposal within 24 business hours.</p>
          </div>
          <ProductEnquiryForm productName={product.name} />
        </div>
      </section>

      {/* Related */}
      <section className="py-16 md:py-24 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <h2 className="font-display text-3xl md:text-4xl font-bold">Related Products</h2>
          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {related.map(p => (
              <Link key={p.slug} href={`/products/${p.slug}`} className="group block rounded-2xl overflow-hidden bg-slate-900/60 border border-slate-800 hover-lift">
                <div className="relative aspect-[4/3]">
                  <Image src={p.image} alt={p.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                </div>
                <div className="p-5">
                  <div className="font-display font-bold group-hover:text-amber-500">{p.name}</div>
                  <div className="mt-1 text-sm text-slate-400">{p.tagline}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
