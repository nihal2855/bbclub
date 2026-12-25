import EventsClient from "./EventsClient";
import { getAllEvents, getEventStatus, sortEventsWithStatus } from "@/lib/events";

// Render per request so status always uses the real server clock (never visitor's clock or build time)
export const dynamic = "force-dynamic";

export const metadata = {
    title: "Events | BUFT Business Club",
    description:
        "Explore upcoming, running, and past events organized by BUFT Business Club.",
};

export default async function EventsPage() {
    const serverNow = Date.now();
    const rawEvents = await getAllEvents();

    const eventsWithStatus = rawEvents.map((event) => ({
        slug: event.slug,
        title: event.title,
        category: event.category,
        text: event.text,
        dateMode: event.dateMode,
        start: event.start,
        end: event.end,
        time: event.time,
        venue: event.venue,
        image: event.image,
        status: getEventStatus(event.start, event.end, serverNow),
    }));

    const sortedEvents = sortEventsWithStatus(eventsWithStatus);

    return <EventsClient events={sortedEvents} />;
}
