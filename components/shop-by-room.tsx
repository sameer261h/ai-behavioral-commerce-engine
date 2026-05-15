import { rooms } from "@/data";
import { RoomCard } from "@/components/room-card";

export function ShopByRoom() {
  return (
    <section className="py-24 lg:py-32 bg-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-amber-400 text-xs tracking-[0.25em] uppercase font-medium mb-4">
            Design by Space
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">
            Shop by Room
          </h2>
        </div>

        {/* Rooms grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </div>
    </section>
  );
}
