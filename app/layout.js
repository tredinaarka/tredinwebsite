import './globals.css';
import { Providers } from './providers';

export const metadata = {
  title: "TRED.in | Engineering Supply. Simplified.",
  description:
    "TRED is India's modern B2B industrial procurement platform connecting businesses with trusted engineering products, verified suppliers, and technical sourcing solutions.",

  keywords: [
    "industrial procurement",
    "B2B industrial platform",
    "engineering products",
    "industrial equipment",
    "centrifugal blowers",
    "axial flow fans",
    "electric motors",
    "rotary air lock valves",
    "industrial suppliers",
    "TRED"
  ],

  openGraph: {
    title: "TRED | Engineering Supply. Simplified.",
    description:
      "India's modern industrial procurement platform.",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-950 text-slate-50 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
