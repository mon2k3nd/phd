"use client";

import { ContactTabletForm } from "@/components/home/ContactTabletForm";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

export function DirectContactBand() {
  const { config } = useSiteConfig();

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
        className="mx-auto flex min-h-[85vh] w-full max-w-[1680px] flex-col items-center justify-center px-4 pt-14 pb-10 sm:min-h-screen sm:px-10 sm:pt-24 sm:pb-16 lg:px-14 xl:px-20"
      >
        <div data-surface="content" className="max-w-xl text-center">
          <h2
            id="contact-heading"
            style={{
              color: "var(--sky-scene-ink)",
              textShadow: "var(--sky-scene-shadow)",
            }}
            className="text-[24px] leading-[1.06] font-semibold tracking-[-0.035em] sm:text-[38px] lg:text-[36px] xl:text-[46px]"
          >
            Liên hệ hợp tác.
          </h2>
          <p
            style={{
              color: "var(--sky-scene-muted)",
              textShadow: "var(--sky-scene-shadow)",
            }}
            className="mt-1.5 text-[13px] font-medium sm:mt-2.5 sm:text-[14.5px]"
          >
            Tư vấn miễn phí 30p ·{" "}
            {config.contact.responseSla || "Phản hồi trong 2–4 giờ"}.
          </p>
        </div>

        {/* Desktop (lg+): Giant Centered iPad Pro M4 Landscape docks smoothly from above, viewport-safe for smaller laptops too */}
        <div className="mt-5 flex w-full justify-center sm:mt-8 lg:mt-9">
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
