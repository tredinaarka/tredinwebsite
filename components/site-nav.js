'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X, Factory, ChevronDown } from 'lucide-react';
import { PRODUCTS } from '@/lib/products';

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '/', label: 'Home' },
    { href: '/#about', label: 'About' },
    { href: '/products', label: 'Products', hasMenu: true },
    { href: '/#industries', label: 'Industries' },
    { href: '/#projects', label: 'Projects' },
    { href: '/#contact', label: 'Contact' },
  ];

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-slate-950/85 backdrop-blur-xl border-b border-slate-800' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:shadow-orange-500/40 transition-shadow">
              <Factory className="w-5 h-5 text-slate-950" strokeWidth={2.5} />
            </div>
            <div className="font-display font-bold text-xl tracking-tight">
              TRED<span className="text-amber-500">.in</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map(l => (
              <div key={l.href} className="relative" onMouseEnter={() => l.hasMenu && setProductsOpen(true)} onMouseLeave={() => l.hasMenu && setProductsOpen(false)}>
                <Link href={l.href} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-amber-500 transition-colors flex items-center gap-1">
                  {l.label}
                  {l.hasMenu && <ChevronDown className="w-3.5 h-3.5" />}
                </Link>
                {l.hasMenu && productsOpen && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-72">
                    <div className="glass rounded-xl p-2 shadow-2xl">
                      {PRODUCTS.map(p => (
                        <Link key={p.slug} href={`/products/${p.slug}`} className="block px-3 py-2.5 rounded-lg hover:bg-slate-800/60 transition-colors group">
                          <div className="font-medium text-sm text-slate-100 group-hover:text-amber-500">{p.name}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{p.tagline}</div>
                        </Link>
                      ))}
                      <div className="mt-1 pt-2 border-t border-slate-800">
                        <Link href="/motors" className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-amber-500/10 transition-colors group">
                          <div>
                            <div className="font-medium text-sm text-amber-400 group-hover:text-amber-300">Motor Price List</div>
                            <div className="text-xs text-slate-500 mt-0.5">ABB • Siemens • CG — live pricing</div>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">New</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="hidden lg:block">
            <Link href="/#rfq" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-all hover:shadow-lg hover:shadow-amber-500/30">
              Request a Quote
            </Link>
          </div>

          <button onClick={() => setOpen(!open)} className="lg:hidden text-slate-100">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-slate-950/95 backdrop-blur-xl border-t border-slate-800">
          <div className="px-6 py-4 space-y-1">
            {links.map(l => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 text-slate-300 hover:text-amber-500 border-b border-slate-800/50">
                {l.label}
              </Link>
            ))}
            <Link href="/motors" onClick={() => setOpen(false)} className="flex items-center justify-between py-3 text-amber-400 hover:text-amber-300 border-b border-slate-800/50">
              Motor Price List
              <span className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">New</span>
            </Link>
            <Link href="/#rfq" onClick={() => setOpen(false)} className="block mt-4 text-center py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold">
              Request a Quote
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
