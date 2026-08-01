import './globals.css';
import { Toaster } from 'sonner';

export const metadata = {
  title: 'TRED.in – Industrial Blowers, Fans, Motors, Valves & Rotary Furnaces | Premium B2B Manufacturer',
  description: 'TRED.in manufactures centrifugal blowers, axial flow fans, electrical motors, rotary air lock valves, rotary furnaces and custom industrial equipment for cement, power, steel, chemical and pharmaceutical industries. Request a quote today.',
  keywords: 'centrifugal blower manufacturer, axial flow fan India, industrial motor supplier, rotary air lock valve, rotary furnace manufacturer, custom industrial equipment, TRED industries',
  openGraph: {
    title: 'TRED.in – Premium Industrial Manufacturing',
    description: 'Enterprise-grade industrial equipment for the world\'s toughest environments.',
    type: 'website',
  },
  robots: 'index, follow',
};

export const viewport = { width: 'device-width', initialScale: 1, maximumScale: 5 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased bg-slate-950 text-slate-100">
        {children}
        <Toaster position="top-right" theme="dark" richColors />
      </body>
    </html>
  );
}
