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
    { href: '/#categories', label: 'Categories' },
    { href: '/#brands', label: 'Brands' },
    { href: '/#products', label: 'Products', hasMenu: true },
    { href: '/#why-tred', label: 'Why TRED' },
    { href: '/#rfq', label: 'RFQ' },
  ];

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-orange-500/20 transition-shadow group-hover:shadow-orange-500/40">
              <Factory className="h-5 w-5 text-slate-950" strokeWidth={2.5} />
            </div>
            <div className="font-display text-xl font-bold tracking-tight text-white">
              TRED<span className="text-amber-500">.in</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <div
                key={link.href}
                className="relative"
                onMouseEnter={() => link.hasMenu && setProductsOpen(true)}
                onMouseLeave={() => link.hasMenu && setProductsOpen(false)}
              >
                <Link href={link.href} className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-amber-400">
                  {link.label}
                  {link.hasMenu && <ChevronDown className="h-3.5 w-3.5" />}
                </Link>
                {link.hasMenu && productsOpen && (
                  <div className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-2">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/95 p-2 shadow-2xl shadow-slate-950/60">
                      {PRODUCTS.map((product) => (
                        <Link key={product.slug} href={`/products/${product.slug}`} className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800/70">
                          <div className="text-sm font-medium text-slate-100 hover:text-amber-400">{product.name}</div>
                          <div className="mt-0.5 text-xs text-slate-500">{product.tagline}</div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="hidden lg:block">
            <Link href="/#rfq" className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400">
              Request a Quote
            </Link>
          </div>

          <button onClick={() => setOpen(!open)} className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-100 lg:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl lg:hidden">
          <div className="mx-auto max-w-7xl px-6 py-4">
            <div className="space-y-1">
              {links.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block border-b border-slate-800/70 py-3 text-slate-300 hover:text-amber-400">
                  {link.label}
                </Link>
              ))}
              <Link href="/#rfq" onClick={() => setOpen(false)} className="mt-3 block rounded-lg bg-amber-500 px-4 py-3 text-center font-semibold text-slate-950">
                Request a Quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
