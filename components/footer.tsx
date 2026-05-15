import Link from "next/link";
import { Globe, Share2, Rss, Heart } from "lucide-react";

const shopLinks = [
  { label: "Living Room", href: "/living-room" },
  { label: "Bedroom", href: "/bedroom" },
  { label: "Dining", href: "/dining" },
  { label: "Home Office", href: "/office" },
  { label: "Lighting", href: "/lighting" },
  { label: "Sale", href: "/sale" },
];

const supportLinks = [
  { label: "Shipping & Returns", href: "/shipping" },
  { label: "Care Guide", href: "/care" },
  { label: "Trade Program", href: "/trade" },
  { label: "Gift Cards", href: "/gift-cards" },
  { label: "Contact Us", href: "/contact" },
  { label: "FAQ", href: "/faq" },
];

const companyLinks = [
  { label: "Our Story", href: "/about" },
  { label: "Craftsmanship", href: "/craftsmanship" },
  { label: "Sustainability", href: "/sustainability" },
  { label: "Press", href: "/press" },
  { label: "Careers", href: "/careers" },
];

const socialLinks = [
  { icon: Globe, label: "Website", href: "#" },
  { icon: Share2, label: "Social", href: "#" },
  { icon: Rss, label: "Blog", href: "#" },
  { icon: Heart, label: "Favorites", href: "#" },
];

export function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-400">
      {/* Top bar */}
      <div className="border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-serif text-2xl font-semibold tracking-widest text-white">
            MAISON
          </span>
          <p className="text-sm text-stone-500 text-center sm:text-right">
            Free shipping on all orders over $500 · Easy 30-day returns
          </p>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-1">
            <p className="text-stone-300 text-sm leading-relaxed mb-6 max-w-xs">
              We believe that beautiful furniture should be made to last —
              crafted with intention, built for life.
            </p>
            <div className="flex items-center gap-4">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="text-stone-500 hover:text-white transition-colors"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-white text-xs tracking-[0.2em] uppercase font-medium mb-6">
              Shop
            </h4>
            <ul className="space-y-3">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-500 hover:text-stone-200 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white text-xs tracking-[0.2em] uppercase font-medium mb-6">
              Support
            </h4>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-500 hover:text-stone-200 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white text-xs tracking-[0.2em] uppercase font-medium mb-6">
              Company
            </h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-500 hover:text-stone-200 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-stone-600">
            © {new Date().getFullYear()} Maison. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="text-xs text-stone-600 hover:text-stone-400 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-stone-600 hover:text-stone-400 transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
