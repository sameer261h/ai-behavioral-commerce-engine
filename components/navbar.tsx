"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, Search, ShoppingBag } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

const navLinks = [
  { label: "Living Room", href: "/living-room" },
  { label: "Bedroom", href: "/bedroom" },
  { label: "Dining", href: "/dining" },
  { label: "Office", href: "/office" },
  { label: "Lighting", href: "/lighting" },
  { label: "Sale", href: "/sale" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-sm shadow-sm border-b border-stone-100"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link
            href="/"
            className={`font-serif text-2xl font-semibold tracking-widest transition-colors ${
              scrolled ? "text-stone-900" : "text-white"
            }`}
          >
            MAISON
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm tracking-wider uppercase transition-colors hover:opacity-60 ${
                  scrolled ? "text-stone-700" : "text-white/90"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-4">
            <button
              aria-label="Search"
              className={`p-1 transition-colors hover:opacity-60 ${
                scrolled ? "text-stone-700" : "text-white"
              }`}
            >
              <Search size={20} />
            </button>
            <button
              aria-label="Cart"
              className={`p-1 relative transition-colors hover:opacity-60 ${
                scrolled ? "text-stone-700" : "text-white"
              }`}
            >
              <ShoppingBag size={20} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-700 text-white text-[10px] rounded-full flex items-center justify-center font-medium">
                2
              </span>
            </button>

            {/* Mobile hamburger */}
            <Sheet>
              <SheetTrigger asChild>
                <button
                  aria-label="Open menu"
                  className={`lg:hidden p-1 transition-colors hover:opacity-60 ${
                    scrolled ? "text-stone-700" : "text-white"
                  }`}
                >
                  <Menu size={22} />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 p-0">
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
                    <span className="font-serif text-xl font-semibold tracking-widest text-stone-900">
                      MAISON
                    </span>
                  </div>
                  <nav className="flex flex-col gap-1 px-6 py-6">
                    {navLinks.map((link) => (
                      <SheetClose asChild key={link.href}>
                        <Link
                          href={link.href}
                          className="py-3 text-base tracking-wider uppercase text-stone-700 border-b border-stone-100 hover:text-stone-900 transition-colors last:border-0"
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    ))}
                  </nav>
                  <div className="mt-auto px-6 py-6 border-t border-stone-100">
                    <p className="text-xs text-stone-400 tracking-widest uppercase">
                      Free shipping on orders over $500
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
