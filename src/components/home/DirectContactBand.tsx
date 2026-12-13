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

        {/* Desktop (lg+): Giant Centered iPad Pro Landscape docks here from above */}
        <div className="mt-8 flex w-full justify-center lg:mt-10">
          <div
            data-device-slot="contact-tablet"
            className="mx-auto hidden h-[514px] w-[740px] max-w-full lg:block xl:h-[569px] xl:w-[820px] 2xl:h-[610px] 2xl:w-[880px]"
          />

          {/* Mobile (< lg): Clean Tablet-Framed Minimalist Form */}
          <div className="w-full max-w-lg overflow-hidden rounded-[26px] border-[8px] border-[#1c1d20] bg-[#1c1d20] shadow-[0_28px_60px_rgba(7,18,38,0.28)] lg:hidden">
            <div className="overflow-hidden rounded-[18px] bg-[#FAFCFF]">
              <ContactTabletForm compact />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
