import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowDown, Maximize2, X } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { IrrigationSimulator } from './components/IrrigationSimulator';
import { OutcomesSection } from './components/OutcomesSection';
import { HERO_METRICS, IMAGES } from './data/caseStudyData';

interface FieldPhotoItem {
  id: string;
  src: string;
  alt: string;
  label: string;
}

const FIELD_PHOTOS: FieldPhotoItem[] = [
  {
    id: 'sensor',
    src: IMAGES.fieldSensor,
    alt: 'Soil moisture probe and drip irrigation line in vineyard loam',
    label: 'Root-Zone Soil Moisture Probe & Drip Line',
  },
  {
    id: 'harvest',
    src: IMAGES.harvestYield,
    alt: 'Mature vineyard grape clusters across balanced canopy',
    label: 'Uniform Canopy & Harvest Yield',
  },
];

export default function App() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<FieldPhotoItem | null>(
    null
  );

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#F9FAF8] text-[#111827]">
        <TopBar onJumpToControl={() => scrollToSection('control')} />

        <main className="mx-auto max-w-[1200px] px-6">
          {/* Parallax Visual Hero Banner */}
          <section ref={heroRef} className="pt-8 pb-12 md:pt-12 md:pb-16">
            <div className="relative overflow-hidden rounded-lg border border-[#E2E6E0] bg-[#111827]">
              <div className="aspect-[16/7] min-h-[290px] w-full overflow-hidden">
                <motion.img
                  src={IMAGES.heroVineyard}
                  alt="Large-scale terraced hillside vineyard"
                  referrerPolicy="no-referrer"
                  style={{ y: heroImageY, scale: heroImageScale }}
                  className="h-full w-full object-cover will-change-transform"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-6 p-6 md:p-10">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h1 className="font-serif text-3xl font-medium tracking-tight text-white sm:text-5xl">
                    Precision Irrigation
                  </h1>
                  <p className="mt-2 text-sm text-white/85">
                    Vineyard Edge Control · Soil Sensors · Per-Zone Solenoid
                    Actuation
                  </p>
                </motion.div>

                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => scrollToSection('control')}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#F2F4F1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Open Zone Control
                  <ArrowDown className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            {/* Animated 4-Column Metric Strip */}
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-b border-[#E2E6E0] py-6 lg:grid-cols-4">
              {HERO_METRICS.map((metric, idx) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.08 + idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="space-y-0.5"
                >
                  <div className="font-mono text-2xl font-semibold tracking-tight text-[#111827] tabular-nums md:text-3xl">
                    {metric.value}
                  </div>
                  <div className="text-xs font-medium text-[#4B5563]">
                    {metric.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Interactive Animated Vineyard Zone Control */}
          <motion.section
            id="control"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="scroll-mt-20 pb-14 md:pb-16"
          >
            <IrrigationSimulator />
          </motion.section>

          {/* Interactive 4-Stage System Architecture */}
          <motion.section
            id="pipeline"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="scroll-mt-20 pb-14 md:pb-16"
          >
            <ArchitectureDiagram />
          </motion.section>

          {/* Animated Water & Yield Analytics */}
          <motion.section
            id="analytics"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="scroll-mt-20 pb-14 md:pb-16"
          >
            <OutcomesSection />
          </motion.section>

          {/* Interactive Field Gallery with Lightbox */}
          <section id="field" className="scroll-mt-20 pb-16">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {FIELD_PHOTOS.map((photo) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E2E6E0] bg-[#EDF0EC]">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1.5 text-xs font-medium text-[#111827] opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" />
                      Expand
                    </span>
                  </div>
                  <span className="mt-2.5 text-xs font-medium text-[#374151] group-hover:text-[#111827]">
                    {photo.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </section>
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-[#E2E6E0] bg-white">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-6 text-xs text-[#4B5563]">
            <span className="font-serif text-sm font-medium text-[#111827]">
              Precision Irrigation
            </span>
            <a
              href="#top"
              className="hover:text-[#111827] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Back to Top
            </a>
          </div>
        </footer>

        {/* Field Image Lightbox Modal */}
        <AnimatePresence>
          {lightboxPhoto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setLightboxPhoto(null)}
              role="dialog"
              aria-modal="true"
              aria-label={lightboxPhoto.label}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl overflow-hidden rounded-lg border border-white/15 bg-[#111827]"
              >
                <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
                  <span className="text-sm font-medium text-white">
                    {lightboxPhoto.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(null)}
                    aria-label="Close expanded view"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="aspect-[4/3] max-h-[75vh] w-full bg-black">
                  <img
                    src={lightboxPhoto.src}
                    alt={lightboxPhoto.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
