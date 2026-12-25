import AboutHeader from "@/components/about-us/AboutHeader";
import AboutStory from "@/components/about-us/AboutStory";
import MissionVision from "@/components/about-us/MissionVision";
import CoreValues from "@/components/about-us/CoreValues";
import TimeLine from "@/components/about-us/TimeLine";
import AboutStatsCta from "@/components/about-us/AboutStatsCta";
import { getTimeline } from "@/lib/getTimeline";

export const metadata = {
    title: "About Us | BUFT Business Club",
    description:
        "BUFT Business Club is a student community of BGMEA University of Fashion & Technology.",
};

export const revalidate = false;

export default async function AboutPage() {
    const timeline = await getTimeline();

    return (
        <main>
            <AboutHeader />
            <AboutStory />
            <MissionVision />
            <CoreValues />
            <TimeLine initialTimeline={timeline} />
            <AboutStatsCta />
        </main>
    );
}
