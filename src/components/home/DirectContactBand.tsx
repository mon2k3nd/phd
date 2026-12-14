"use client";

import { Mail } from "lucide-react";
import { ContactTabletForm } from "@/components/home/ContactTabletForm";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

export function DirectContactBand() {
  const { config } = useSiteConfig();
  const emailDisplay = config.contact.email || "mon2k3nd@gmail.com";
  const emailHref = `mailto:${emailDisplay}`;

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
        className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col items-center justify-center px-[clamp(16px,4vw,64px)] py-[clamp(48px,6.5vw,120px)] pt-24"
      >
        <div data-surface="content" className="max-w-xl text-center">
          <h2
            id="contact-heading"
            style={{
              color: "var(--sky-scene-ink)",
              textShadow: "var(--sky-scene-shadow)",
            }}
            className="text-[clamp(28px,4vw,52px)] leading-[1.06] font-semibold tracking-[-0.035em]"
          >
            Liên hệ hợp tác.
          </h2>
          <p
            style={{
              color: "var(--sky-scene-muted)",
              textShadow: "var(--sky-scene-shadow)",
            }}
            className="mt-2.5 text-[14.5px] font-medium"
          >
            Tư vấn miễn phí 30p ·{" "}
            {config.contact.responseSla || "Phản hồi trong 2–4 giờ"}.
          </p>
        </div>

        {/* Desktop (lg+): Giant Centered iPad Pro M4 Landscape docks smoothly from above, viewport-safe for smaller laptops too */}
        <div className="mt-8 flex w-full justify-center lg:mt-9">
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

        {/* Direct contact channel — single sleek sky-glass bar */}
        <div
          data-surface="content"
          style={{
            backgroundColor: "var(--sky-glass-bg)",
            borderColor: "var(--sky-glass-border)",
            color: "var(--sky-glass-ink)",
          }}
          className="mt-7 inline-flex w-full max-w-md flex-wrap items-center justify-center rounded-full border p-1 shadow-[0_12px_32px_rgba(2,6,23,0.22)] transition-[background-color,border-color,color] duration-300 sm:w-auto sm:max-w-none"
        >
          <a
            href={emailHref}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-medium transition-colors hover:bg-white/10 sm:w-auto"
          >
            <Mail
              style={{ color: "var(--sky-glass-accent)" }}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>{emailDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
