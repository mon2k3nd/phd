import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SiteConfigProvider } from "@/components/providers/SiteConfigProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ScrollSceneProvider } from "@/components/providers/ScrollSceneProvider";
import { SkyAtmosphereCanvas } from "@/components/effects/SkyAtmosphereCanvas";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["vietnamese", "latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#CFE9FF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://phddeveloper.vn"),
  title: {
    default: "PHD Developer — Full-Stack Web Portfolio",
    template: "%s | PHD Developer",
  },
  description:
    "Hồ sơ năng lực, kiến trúc web tốc độ cao và sản phẩm công nghệ do PHD Developer trực tiếp thiết kế và lập trình.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "PHD Developer",
    title: "PHD Developer — Full-Stack Web Portfolio",
    description:
      "Hồ sơ năng lực, sản phẩm công nghệ và các dự án Web tương tác do PHD Developer trực tiếp thiết kế và lập trình.",
    images: [
      {
        url: "/images/ecosystem-hero.png",
        width: 1440,
        height: 900,
        alt: "PHD Developer — Full-Stack Web Portfolio",
      },
    ],
  },
};

const themeInitScript = `
(function() {
  try {
    var root = document.documentElement;
    localStorage.setItem('phd_theme', 'light');
    root.dataset.theme = 'light';
    root.dataset.tone = 'light';
    root.dataset.brand = 'black';
    root.dataset.activeScene = 'hero';
  } catch (e) {
    var r = document.documentElement;
    r.dataset.theme = 'light';
    r.dataset.tone = 'light';
    r.dataset.brand = 'black';
    r.dataset.activeScene = 'hero';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-theme="light"
      data-tone="light"
      data-brand="black"
      data-active-scene="hero"
      className={`${beVietnamPro.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#DFF0FF] font-sans text-[#0B172A] antialiased selection:bg-[#0284C7] selection:text-white">
        <a href="#top" className="skip-link">
          Chuyển tới nội dung chính
        </a>
        <ThemeProvider>
          <SiteConfigProvider>
            <SmoothScrollProvider>
              <ScrollSceneProvider>
                <SkyAtmosphereCanvas />
                <div className="relative z-10">
                  <Header />
                  <main id="top" className="relative min-h-screen">
                    {children}
                  </main>
                  <Footer />
                </div>
              </ScrollSceneProvider>
            </SmoothScrollProvider>
          </SiteConfigProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
