import Image from "next/image";
import Link from "next/link";
import { heroData } from "@/data";

export function Hero() {
  return (
    <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <Image
        src={heroData.image}
        alt="Elegant living room"
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/20" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl">
          <p className="text-amber-400 text-xs tracking-[0.3em] uppercase mb-6 font-medium">
            New Collection 2025
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold text-white leading-tight mb-6 whitespace-pre-line">
            {heroData.headline}
          </h1>
          <p className="text-white/80 text-lg sm:text-xl mb-10 max-w-lg leading-relaxed">
            {heroData.subheadline}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-stone-900 text-sm font-medium tracking-wider uppercase hover:bg-amber-50 transition-colors duration-200"
            >
              {heroData.ctaPrimary}
            </Link>
            <Link
              href="/collection"
              className="inline-flex items-center justify-center px-8 py-4 border border-white/70 text-white text-sm font-medium tracking-wider uppercase hover:bg-white/10 transition-colors duration-200"
            >
              {heroData.ctaSecondary}
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-white/50 text-[10px] tracking-[0.25em] uppercase">
          Scroll
        </span>
        <div className="w-px h-10 bg-white/30 animate-pulse" />
      </div>
    </section>
  );
}
