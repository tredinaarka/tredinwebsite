'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck, Award, Cog, Wrench, Rocket,
  Factory, Flame, Zap, Fuel, FlaskConical, Pill, Wheat, Mountain, Shirt, Droplets,
  Car, Ship, Sparkles, TrendingUp, Globe, Users, Package, Clock, Send, Loader2
} from 'lucide-react';
import SiteNav from '@/components/site-nav';
import SiteFooter from '@/components/site-footer';
import { PRODUCTS, INDUSTRIES, PROJECTS } from '@/lib/products';

const ICONS = { Factory, Flame, Zap, Fuel, FlaskConical, Pill, Wheat, Mountain, Shirt, Droplets, Car, Ship };

function Stat({ value, label, suffix = '' }) {
  return (
    <div className="text-center">
      <div className="font-display text-4xl md:text-5xl font-bold text-gradient">{value}{suffix}</div>
      <div className="mt-2 text-xs md:text-sm text-slate-400 uppercase tracking-wider">{label}</div>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-widest">
      <Sparkles className="w-3 h-3" /> {children}
    </div>
  );
}

function Hero() {
  return (
    <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden">
      <div className="absolute inset-0 gradient-radial pointer-events-none" />
      <div className="absolute inset-0 grid-pattern opacity-30 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <SectionLabel>Engineered in India • Trusted Worldwide</SectionLabel>
            <h1 className="mt-6 font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight">
              Industrial power,<br />
              <span className="text-gradient">precisely engineered.</span>
            </h1>
            <p className="mt-6 text-lg text-slate-300 leading-relaxed max-w-xl">
              TRED manufactures premium centrifugal blowers, axial fans, motors, rotary valves and custom industrial systems — built for cement, power, steel, chemical and pharmaceutical plants worldwide.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#rfq" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold transition-all hover:shadow-xl hover:shadow-amber-500/30">
                Request a Quote <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold transition-all">
                Explore Products
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-5 text-sm text-slate-400">
              {['ISO 9001:2015', 'CE Certified', 'IBR Approved', 'Made in India'].map(b => (
                <div key={b} className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-amber-500" /> {b}</div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="relative">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
              <Image src="https://images.unsplash.com/photo-1511454493857-0a29f2c023c7?crop=entropy&cs=srgb&fm=jpg&q=85" alt="Industrial manufacturing facility" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
            </div>
            <div className="absolute -bottom-6 -left-6 glass rounded-2xl p-5 max-w-[240px] hidden md:block">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 flex items-center justify-center"><Award className="w-5 h-5 text-amber-500" /></div>
                <div>
                  <div className="font-display font-bold text-2xl">25+</div>
                  <div className="text-xs text-slate-400">Years of engineering excellence</div>
                </div>
              </div>
            </div>
            <div className="absolute -top-4 -right-4 glass rounded-2xl p-5 max-w-[240px] hidden md:block">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 flex items-center justify-center"><Globe className="w-5 h-5 text-amber-500" /></div>
                <div>
                  <div className="font-display font-bold text-2xl">30+</div>
                  <div className="text-xs text-slate-400">Countries shipped</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-20 md:mt-28 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6 py-10 border-y border-slate-800">
          <Stat value="2000" suffix="+" label="Installations" />
          <Stat value="30" suffix="+" label="Export Countries" />
          <Stat value="500" suffix="+" label="Enterprise Clients" />
          <Stat value="25" suffix="+" label="Years Experience" />
        </div>
      </div>
    </section>
  );
}

function About() {
  const capabilities = [
    { icon: Cog, title: 'In-House Engineering', desc: '3D CAD, FEA, CFD analysis and R&D on every product line.' },
    { icon: Wrench, title: 'Full-Scale Manufacturing', desc: 'CNC machining, precision fabrication, and dynamic balancing.' },
    { icon: ShieldCheck, title: 'Rigorous QA/QC', desc: 'ISO 9001:2015 processes with TPI and third-party validation.' },
    { icon: Rocket, title: 'Global Logistics', desc: 'Turnkey delivery, on-site installation and 24/7 aftermarket support.' },
  ];
  return (
    <section id="about" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <SectionLabel>About TRED Industries</SectionLabel>
            <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold leading-[1.1]">Building the machines that build the world.</h2>
            <p className="mt-6 text-slate-300 leading-relaxed">
              For over two decades, TRED has been engineering, manufacturing and supplying heavy-duty industrial equipment to Fortune 500 factories, EPC contractors and government undertakings. Our vertically-integrated facility in Gujarat combines design, casting, machining, assembly and testing under one roof — delivering unmatched quality control and lead-times.
            </p>
            <div className="mt-8 space-y-3">
              {['Vertically integrated manufacturing facility', 'Dedicated R&D and prototyping centre', 'Global sales network across 30+ countries', '24/7 spare parts and service support'].map(t => (
                <div key={t} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center mt-0.5 shrink-0"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /></div>
                  <div className="text-slate-300">{t}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {capabilities.map((c, i) => (
              <motion.div key={c.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover-lift">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4">
                  <c.icon className="w-5 h-5 text-amber-500" />
                </div>
                <div className="font-display font-semibold text-lg">{c.title}</div>
                <div className="mt-2 text-sm text-slate-400 leading-relaxed">{c.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductsSection() {
  return (
    <section id="products" className="py-24 md:py-32 relative">
      <div className="absolute inset-0 grid-pattern opacity-20 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <SectionLabel>Product Portfolio</SectionLabel>
            <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold leading-[1.1] max-w-2xl">Six product lines. One promise: uncompromised engineering.</h2>
          </div>
          <Link href="/products" className="inline-flex items-center gap-2 text-amber-500 hover:text-amber-400 font-semibold">
            View all products <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.map((p, i) => (
            <motion.div key={p.slug} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link href={`/products/${p.slug}`} className="group block rounded-2xl overflow-hidden bg-slate-900/60 border border-slate-800 hover-lift h-full">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={p.image} alt={p.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <div className="px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur border border-slate-800 text-xs text-amber-400 font-medium">0{i + 1}</div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="font-display font-bold text-xl group-hover:text-amber-500 transition-colors">{p.name}</div>
                  <div className="mt-1.5 text-sm text-amber-500/80">{p.tagline}</div>
                  <p className="mt-3 text-sm text-slate-400 line-clamp-2 leading-relaxed">{p.shortDescription}</p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200 group-hover:text-amber-500">
                    Explore <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Industries() {
  return (
    <section id="industries" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <SectionLabel>Industries Served</SectionLabel>
          <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">Trusted across 12 core industries</h2>
          <p className="mt-5 text-slate-400">From cement plants in Rajasthan to petrochemical refineries in the Middle East, our equipment keeps critical processes running — 24/7, 365 days a year.</p>
        </div>

        <div className="mt-14 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {INDUSTRIES.map((ind, i) => {
            const Icon = ICONS[ind.icon] || Factory;
            return (
              <motion.div key={ind.name} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: (i % 6) * 0.05 }}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover-lift text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-amber-500" />
                </div>
                <div className="font-medium text-sm text-slate-100">{ind.name}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <SectionLabel>Featured Projects</SectionLabel>
            <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">Delivered. Commissioned. Running.</h2>
          </div>
          <div className="text-slate-400 max-w-md text-sm">Selected projects from our recent order book across cement, power, chemical and metallurgical sectors.</div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECTS.map((p, i) => (
            <motion.div key={p.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="group relative rounded-2xl overflow-hidden border border-slate-800 aspect-[4/5]">
              <Image src={p.image} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="text-xs text-amber-400 font-semibold uppercase tracking-widest">{p.year}</div>
                <div className="mt-2 font-display font-bold text-lg leading-tight">{p.title}</div>
                <div className="mt-1 text-sm text-slate-400">{p.client}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RFQForm() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', country: 'India', product: PRODUCTS[0].name, quantity: '', specifications: '', message: '' });
  const [motorRef, setMotorRef] = useState('');

  // Prefill from ?product= &motor= &slug= query params (used by "Contact for Pricing")
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('product');
    const m = params.get('motor');
    if (p || m) {
      setForm(f => {
        const match = PRODUCTS.find(x => x.name.toLowerCase() === String(p || '').toLowerCase());
        const product = match ? match.name : (p || f.product);
        const specs = m ? `Motor reference: ${m}${f.specifications ? '\n' + f.specifications : ''}` : f.specifications;
        return { ...f, product, specifications: specs };
      });
      if (m) setMotorRef(m);
      // Smooth-scroll to the RFQ section
      setTimeout(() => {
        const el = document.getElementById('rfq');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/rfq', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, motorRef }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      toast.success(data.message || 'RFQ submitted');
      setForm({ name: '', email: '', phone: '', company: '', country: 'India', product: PRODUCTS[0].name, quantity: '', specifications: '', message: '' });
      setMotorRef('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full px-4 py-3 rounded-lg bg-slate-950/60 border border-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition-all text-slate-100 placeholder:text-slate-500';

  return (
    <section id="rfq" className="py-24 md:py-32 relative">
      <div className="absolute inset-0 gradient-radial opacity-60 pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-5 gap-10 items-start">
          <div className="lg:col-span-2">
            <SectionLabel>Request for Quotation</SectionLabel>
            <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold leading-[1.1]">Get an engineered quote in <span className="text-gradient">24 hours.</span></h2>
            <p className="mt-5 text-slate-400 leading-relaxed">Share your project requirements. Our application engineers will respond with a technically-validated proposal, drawings and delivery schedule.</p>
            <div className="mt-8 space-y-4">
              {[
                { icon: Clock, title: '24-hour response', desc: 'Every RFQ acknowledged within one business day.' },
                { icon: Users, title: 'Dedicated engineer', desc: 'A single point of contact from quote to commissioning.' },
                { icon: Package, title: 'Turnkey scope', desc: 'From design to on-site installation and training.' },
              ].map(f => (
                <div key={f.title} className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                    <f.icon className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-100">{f.title}</div>
                    <div className="text-sm text-slate-400">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={submit} className="lg:col-span-3 rounded-2xl bg-slate-900/60 border border-slate-800 p-6 md:p-8 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Full Name *</label>
                <input required className={`mt-1.5 ${inputCls}`} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Doe" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Company *</label>
                <input required className={`mt-1.5 ${inputCls}`} value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="ABC Industries Ltd." />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Business Email *</label>
                <input required type="email" className={`mt-1.5 ${inputCls}`} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Phone</label>
                <input className={`mt-1.5 ${inputCls}`} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Country</label>
                <input className={`mt-1.5 ${inputCls}`} value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Product Interest *</label>
                <select required className={`mt-1.5 ${inputCls}`} value={form.product} onChange={e => setForm({ ...form, product: e.target.value })}>
                  {PRODUCTS.map(p => <option key={p.slug} value={p.name} className="bg-slate-900">{p.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Quantity / Capacity</label>
              <input className={`mt-1.5 ${inputCls}`} value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="e.g., 2 units, 50,000 m³/hr" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Technical Specifications</label>
              <textarea rows={2} className={`mt-1.5 ${inputCls}`} value={form.specifications} onChange={e => setForm({ ...form, specifications: e.target.value })} placeholder="Airflow, pressure, temperature, material, etc." />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Project Details / Application *</label>
              <textarea required rows={4} className={`mt-1.5 ${inputCls}`} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Briefly describe your application, timeline and any specific requirements..." />
            </div>
            <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all disabled:opacity-60 hover:shadow-xl hover:shadow-amber-500/30">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4" /> Submit RFQ</>}
            </button>
            <p className="text-xs text-slate-500 text-center">By submitting you agree to be contacted by our sales team. We respect your privacy.</p>
          </form>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="py-24 md:py-32 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: Factory, label: 'Head Office', value: 'Plot 42, Industrial Area, Ahmedabad, Gujarat 380015, India' },
            { icon: TrendingUp, label: 'Sales & Enquiries', value: '+91 98765 43210 \nsales@tred.in' },
            { icon: Users, label: 'Aftermarket & Service', value: '+91 98765 43211 \nservice@tred.in' },
          ].map(c => (
            <div key={c.label} className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-5">
                <c.icon className="w-5 h-5 text-amber-500" />
              </div>
              <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold">{c.label}</div>
              <div className="mt-2 text-slate-200 whitespace-pre-line leading-relaxed">{c.value}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main className="relative overflow-x-hidden">
      <SiteNav />
      <Hero />
      <About />
      <ProductsSection />
      <Industries />
      <Projects />
      <RFQForm />
      <ContactSection />
      <SiteFooter />
    </main>
  );
}
