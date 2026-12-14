"use client";

import { ContactTabletForm } from "@/components/home/ContactTabletForm";

export function DirectContactBand() {
  return (
    <section
      id="contact"
      data-scene="contact"
      aria-labelledby="contact-heading"
      style={{ contain: "layout style" }}
      className="relative bg-transparent"
    >
      <span id="lien-he" aria-hidden="true" className="sr-only" />

      <div
        id="contact-form"
        className="mx-auto flex min-h-screen w-full max-w-[1680px] flex-col items-center justify-center px-6 pt-28 pb-16 sm:px-10 lg:px-14 xl:px-20"
      >
        <div data-surface="content" className="text-center">
          <h2
            id="contact-heading"
            className="text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-[#0B172A] [text-shadow:0_2px_22px_rgba(255,255,255,0.72)] sm:text-5xl xl:text-[52px]"
          >
            Liên hệ hợp tác.
          </h2>
        </div>

        {/* Desktop (lg+): Giant Centered iPad Pro M4 Landscape docks smoothly from above, viewport-safe for smaller laptops too */}
        <div className="mt-8 flex w-full justify-center lg:mt-10">
          <div
            data-device-slot="contact-tablet"
            className="mx-auto hidden aspect-[568/400] max-w-full lg:block lg:w-[min(740px,calc(66vh*1.42))] xl:w-[min(820px,calc(68vh*1.42))] 2xl:w-[min(880px,calc(70vh*1.42))]"
          />

          {/* Mobile (< lg): Space Black iPad Pro M4 Framed Minimalist Form */}
          <div className="w-full max-w-lg overflow-hidden rounded-[26px] border-[8px] border-[#1c1d20] bg-[#1c1d20] ring-1 ring-white/15 shadow-[0_28px_60px_rgba(7,18,38,0.28)] lg:hidden">
            <div className="overflow-hidden rounded-[18px] bg-[#F1F5F9]">
              <ContactTabletForm compact />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
