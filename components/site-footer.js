import Link from 'next/link';
import { Factory, Mail, Phone, MapPin, Linkedin, Facebook, Youtube } from 'lucide-react';
import { PRODUCTS } from '@/lib/products';

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10">
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-5">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <Factory className="w-5 h-5 text-slate-950" strokeWidth={2.5} />
              </div>
              <div className="font-display font-bold text-xl">TRED<span className="text-amber-500">.in</span></div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Engineered in India for the world&apos;s toughest industrial environments. Manufacturing premium blowers, fans, motors, valves and custom systems since inception.
            </p>
            <div className="flex gap-3 mt-6">
              {[Linkedin, Facebook, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-500 hover:border-amber-500/50 transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="font-display font-semibold text-sm text-slate-100 mb-4 uppercase tracking-wider">Products</div>
            <ul className="space-y-2.5">
              {PRODUCTS.map(p => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className="text-sm text-slate-400 hover:text-amber-500 transition-colors">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-display font-semibold text-sm text-slate-100 mb-4 uppercase tracking-wider">Company</div>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/#about" className="hover:text-amber-500">About Us</Link></li>
              <li><Link href="/#industries" className="hover:text-amber-500">Industries</Link></li>
              <li><Link href="/#projects" className="hover:text-amber-500">Projects</Link></li>
              <li><Link href="/#contact" className="hover:text-amber-500">Contact</Link></li>
              <li><Link href="/#rfq" className="hover:text-amber-500">Request Quote</Link></li>
            </ul>
          </div>

          <div>
            <div className="font-display font-semibold text-sm text-slate-100 mb-4 uppercase tracking-wider">Contact</div>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5"><MapPin className="w-4 h-4 mt-0.5 text-amber-500 shrink-0" /> Plot 42, Industrial Area, Ahmedabad, Gujarat 380015, India</li>
              <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-amber-500" /> +91 98765 43210</li>
              <li className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-amber-500" /> sales@tred.in</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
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
