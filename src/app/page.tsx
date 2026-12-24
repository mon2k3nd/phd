import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroIntro } from "@/components/home/HeroIntro";
import { SelectedWorkShowcase } from "@/components/home/SelectedWorkShowcase";
import { ServicesBand } from "@/components/home/ServicesBand";
import { ProcessAndProofBand } from "@/components/home/ProcessAndProofBand";
import { DirectContactBand } from "@/components/home/DirectContactBand";
import { DeviceChoreographyLayer } from "@/components/home/DeviceChoreographyLayer";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="relative min-h-screen">
        <div className="relative bg-transparent">
          <DeviceChoreographyLayer />
          <div className="relative z-10">
            <HeroIntro />
            <SelectedWorkShowcase />
            <ServicesBand />
            <ProcessAndProofBand />
            <DirectContactBand />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
