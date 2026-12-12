import { HeroIntro } from "@/components/home/HeroIntro";
import { SelectedWorkShowcase } from "@/components/home/SelectedWorkShowcase";
import { DirectContactBand } from "@/components/home/DirectContactBand";
import { SpiderWebArsenal } from "@/components/home/SpiderWebArsenal";
import { DeviceChoreographyLayer } from "@/components/home/DeviceChoreographyLayer";

export default function HomePage() {
  return (
    <div className="relative bg-transparent">
      <DeviceChoreographyLayer />
      <div className="relative z-10">
        <HeroIntro />
        <SelectedWorkShowcase />
        <DirectContactBand />
        <SpiderWebArsenal />
      </div>
    </div>
  );
}
