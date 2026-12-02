import { motion } from "framer-motion";
import { BRAND_LOGOS, type BrandLogo } from "../data/brands";

function BrandLogoItem({ brand }: { brand: BrandLogo }) {
  return (
    <div
      className="flex items-center px-6 sm:px-8 py-3.5 shrink-0 select-none"
      title={brand.name}
    >
      {brand.logoUrl ? (
        <img
          src={brand.logoUrl}
          alt={brand.name}
          loading="lazy"
          className="h-8 sm:h-9 w-auto object-contain grayscale opacity-80"
        />
      ) : (
        <div className="flex flex-col items-center text-center leading-none">
          <span className="font-podium text-xl sm:text-2xl font-bold tracking-wide text-slate-700 dark:text-slate-200 whitespace-nowrap">
            {brand.name}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">
            {brand.category}
          </span>
        </div>
      )}
    </div>
  );
}

export default function BrandsMarquee() {
  if (BRAND_LOGOS.length === 0) return null;

  return (
    <section
      aria-label="Brands I've Worked With"
      className="py-12 sm:py-16 bg-white dark:bg-navy-950 border-y border-slate-200/80 dark:border-slate-800/80 relative overflow-hidden transition-colors"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 mb-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400 font-bold">
            Trusted Collaborations
          </span>
          <h2 className="font-podium text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white tracking-tight uppercase">
            Brands I&apos;ve Worked With
          </h2>
        </motion.div>
      </div>

      {/* Infinite Horizontal Marquee Container */}
      <div className="relative w-full overflow-hidden">
        {/* Left & Right Soft Edge Fades */}
        <div className="absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-white dark:from-navy-950 to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-white dark:from-navy-950 to-transparent z-10 pointer-events-none" />

        {/* Duplicated Track for Seamless Infinite Loop */}
        <div className="flex w-max animate-brand-marquee">
          <div className="flex items-center gap-4 sm:gap-8 pr-4 sm:pr-8">
            {BRAND_LOGOS.map((brand) => (
              <BrandLogoItem key={`track1-${brand.id}`} brand={brand} />
            ))}
          </div>
          <div className="flex items-center gap-4 sm:gap-8 pr-4 sm:pr-8" aria-hidden="true">
            {BRAND_LOGOS.map((brand) => (
              <BrandLogoItem key={`track2-${brand.id}`} brand={brand} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
