import Link from 'next/link';
import { Factory, Mail, Phone, MapPin, Linkedin, Facebook, Youtube } from 'lucide-react';
import { PRODUCTS } from '@/lib/products';

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2">
            <Link href="/" className="mb-5 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600">
                <Factory className="h-5 w-5 text-slate-950" strokeWidth={2.5} />
              </div>
              <div className="font-display text-xl font-bold text-white">
                TRED<span className="text-amber-500">.in</span>
              </div>
            </Link>
            <p className="max-w-md text-sm leading-6 text-slate-400">
              TRED is a premium industrial procurement marketplace for plant engineers, sourcing managers and project buyers seeking verified equipment, reliable suppliers and fast quotation support.
            </p>
            <div className="mt-6 flex gap-3">
              {[Linkedin, Facebook, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-400 transition-colors hover:border-amber-500/50 hover:text-amber-500">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-slate-100">Products</div>
            <ul className="space-y-2.5">
              {PRODUCTS.slice(0, 5).map((product) => (
                <li key={product.slug}>
                  <Link href={`/products/${product.slug}`} className="text-sm text-slate-400 transition-colors hover:text-amber-500">
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-slate-100">Company</div>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/#categories" className="hover:text-amber-500">Categories</Link></li>
              <li><Link href="/#brands" className="hover:text-amber-500">Brands</Link></li>
              <li><Link href="/#products" className="hover:text-amber-500">Products</Link></li>
              <li><Link href="/#why-tred" className="hover:text-amber-500">Why TRED</Link></li>
              <li><Link href="/#rfq" className="hover:text-amber-500">Request Quote</Link></li>
            </ul>
          </div>

          <div>
            <div className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-slate-100">Contact</div>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span className="whitespace-pre-line">DEBIR PARA, MITRA NAGAR, III No. GATE
Howrah, West Bengal 711114
India</span>
              </li>
              <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-amber-500" /> +91 8100330040</li>
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-amber-500" /> tred@arkamondal.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 md:flex-row">
          <div className="text-xs text-slate-500">© {new Date().getFullYear()} TRED Industries Pvt. Ltd. All rights reserved.</div>
          <div className="flex gap-6 text-xs text-slate-500">
            <a href="#" className="hover:text-amber-500">Privacy Policy</a>
            <a href="#" className="hover:text-amber-500">Terms of Service</a>
            <a href="#" className="hover:text-amber-500">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
