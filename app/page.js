import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Factory,
  Gauge,
  PackageCheck,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import SiteNav from '@/components/site-nav';
import SiteFooter from '@/components/site-footer';
import Hero from '@/components/home/Hero';
import SectionHeading from '@/components/home/SectionHeading';
import ProductCategoryCard from '@/components/home/ProductCategoryCard';
import BrandCard from '@/components/home/BrandCard';
import { PRODUCTS } from '@/lib/products';
import { CATEGORIES } from '@/lib/data/categories';
import { BRANDS } from '@/lib/data/brands';

const CATEGORY_ICONS = {
  Fan: Sparkles,
  Zap,
  Package: Boxes,
  Factory,
  Settings: SlidersHorizontal,
  Cog: Wrench,
};

const whyTred = [
  {
    icon: ShieldCheck,
    title: 'Verified industrial suppliers',
    desc: 'Every listing is curated for technical reliability, export readiness and responsive support.',
  },
  {
    icon: Truck,
    title: 'Fast RFQ execution',
    desc: 'Procurement teams can request pricing, volume, and custom configuration in minutes.',
  },
  {
    icon: Gauge,
    title: 'Specification-led sourcing',
    desc: 'Search by airflow, duty cycle, motor rating, material class and application fit.',
  },
  {
    icon: PackageCheck,
    title: 'Documentation support',
    desc: 'Get compliance, datasheets, drawings, and post-sales service guidance from one place.',
  },
];

export default function HomePage() {
  const featuredProducts = PRODUCTS.slice(0, 4);

  return (
    <main className="relative overflow-x-hidden bg-slate-950 text-slate-100">
      <SiteNav />
      <Hero />

      <section id="categories" className="py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Marketplace categories"
            title="Source high-performance industrial equipment faster"
            description="From air handling and motors to material handling and process systems, the TRED marketplace keeps engineering procurement teams in one place."
          />

          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {CATEGORIES.map((category, index) => {
              const Icon = CATEGORY_ICONS[category.icon] || Factory;
              return (
                <ProductCategoryCard
                  key={category.slug}
                  icon={Icon}
                  name={category.name}
                  description="Browse curated industrial solutions tailored for plant engineers and procurement teams."
                  count={12 + index * 3}
                  href="/products"
                />
              );
            })}
          </div>
        </div>
      </section>

      <section id="brands" className="py-24 md:py-28 border-y border-slate-800/80 bg-slate-900/30">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Featured brands"
            title="Trusted manufacturing partners behind every quote"
            description="Buyer confidence comes from verified brands, technical depth and repeatable after-sales service."
            align="center"
          />

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {BRANDS.map((brand) => (
              <BrandCard
                key={brand.slug}
                name={brand.name}
                badge={brand.type}
                description={brand.description}
                image="https://images.unsplash.com/photo-1511454493857-0a29f2c023c7?crop=entropy&cs=srgb&fm=jpg&q=85"
              />
            ))}
          </div>
        </div>
      </section>

      <section id="products" className="py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Featured products"
              title="Top-performing categories buyers are sourcing now"
              description="Curated highlights from our premium industrial portfolio designed for plant reliability, performance, and long-term value."
            />
            <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-amber-400 hover:text-amber-300">
              Browse all products <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {featuredProducts.map((product) => (
              <article key={product.slug} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
                <div className="relative h-56">
                  <Image src={product.image} alt={product.name} fill sizes="100vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                </div>
                <div className="p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-400">{product.tagline}</div>
                  <div className="mt-2 text-xl font-semibold text-white">{product.name}</div>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{product.shortDescription}</p>
                  <Link href={`/products/${product.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-amber-400">
                    View details <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="why-tred" className="py-24 md:py-28 border-y border-slate-800/80 bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why TRED"
            title="A procurement platform designed for industrial confidence"
            description="The B2B workflow is built for speed, technical clarity and dependable supply chain outcomes."
            align="center"
          />

          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {whyTred.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-4 text-lg font-semibold text-white">{item.title}</div>
                  <div className="mt-2 text-sm leading-6 text-slate-400">{item.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="rfq" className="py-24 md:py-28">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="grid gap-8 rounded-[28px] border border-slate-800 bg-[linear-gradient(135deg,rgba(251,146,60,0.12),rgba(9,13,24,0.9))] p-8 md:p-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-400">
                Request a quote
              </div>
              <h2 className="mt-4 font-display text-3xl font-bold text-white md:text-4xl">
                Let our engineering team shortlist the right equipment for your plant.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
                Share your operating conditions, target volumes, and performance requirements. TRED will help you compare, validate and procure the right industrial solution with confidence.
              </p>
              <div className="mt-6 space-y-3 text-sm text-slate-200">
                {['Quick product matching', 'Technical support', 'Fast quotation turnaround'].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-amber-400" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6">
              <div className="grid gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Requirement</div>
                  <div className="mt-2 text-sm text-white">High-efficiency ventilation package for a 24/7 processing facility</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Buyers</div>
                  <div className="mt-2 text-sm text-white">Plant engineering, procurement and maintenance teams</div>
                </div>
                <Link href="/products" className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400">
                  Start RFQ <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="pb-24 md:pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Factory,
                title: 'Corporate office',
                body: 'DEBIR PARA, MITRA NAGAR, III No. GATE\nHowrah, West Bengal 711114\nIndia',
              },
              {
                icon: Store,
                title: 'Sales desk',
                body: '+91 8100330040 · tred@arkamondal.com',
              },
              {
                icon: Wrench,
                title: 'Service support',
                body: '+91 8100330040 · tred@arkamondal.com',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-4 text-base font-semibold text-white">{item.title}</div>
                  <div className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-400">{item.body}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
