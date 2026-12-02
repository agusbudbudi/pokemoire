import { getUpcomingEvents } from "@/lib/events";
import { EventSlider } from "./EventSlider";

/** Section "Event terdekat" di beranda. Tidak tampil kalau tidak ada event yang akan datang. */
export async function EventsSection() {
  const events = await getUpcomingEvents(12);
  if (events.length === 0) return null;

  return (
    <section
      id="event"
      aria-labelledby="event-title"
      className="mx-auto max-w-[1280px] px-4 pb-20 sm:px-8 sm:pb-24"
    >
      <div className="border-t-[1.5px] border-ink pt-12">
        <div className="mb-2 font-mono text-[13px] tracking-[2px] text-rust">
          AGENDA
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="event-title"
            className="font-serif text-[clamp(44px,6vw,64px)] leading-none font-normal tracking-[-1.5px]"
          >
            Event <i className="text-ochre">terdekat</i>
          </h2>
          <p className="max-w-[360px] text-[15px] text-muted">
            Meetup, turnamen, dan promo. Daftar cukup lewat WhatsApp.
          </p>
        </div>
        <div className="mt-6">
          <EventSlider events={events} />
        </div>
      </div>
    </section>
  );
}
