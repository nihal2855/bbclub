import AboutUs from "@/components/homePage/AboutUs";
import Activities from "@/components/homePage/Activities";
import ClubStats from "@/components/homePage/ClubStats";
import Events from "@/components/homePage/Events";
import JoinUs from "@/components/homePage/JoinUs";
import Partners from "@/components/homePage/Partners";
import Popup from "@/components/homePage/Popup";
import Slider from "@/components/homePage/Slider";
import { getAllEvents } from "@/lib/events";
import { getHeroSliders } from "@/lib/getHeroSliders";
import { getPartners } from "@/lib/getPartners";
import { getPopup } from "@/lib/getPopup";

// Cache indefinitely until cleared on demand by revalidate routes
export const revalidate = false;

export default async function Home() {
  const [slides, partners, popup, events] = await Promise.all([
    getHeroSliders(),
    getPartners(),
    getPopup(),
    getAllEvents(),
  ]);

  return (
    <>
      <Popup popup={popup} />
      <Slider initialSlides={slides} />
      <ClubStats eventCount={events?.length ?? 0} />
      <AboutUs />
      <Activities />
      <Events />
      <Partners initialPartners={partners} />
      <JoinUs />
    </>
  );
}
