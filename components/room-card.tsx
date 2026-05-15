"use client";

// Client component so we can fire ROOM_VIEW on click.
// ShopByRoom (the parent) stays a Server Component.

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Room } from "@/types";
import { useTracking } from "@/hooks/use-tracking";

interface RoomCardProps {
  room: Room;
}

export function RoomCard({ room }: RoomCardProps) {
  const { track } = useTracking();

  function handleClick() {
    track("ROOM_VIEW", {
      roomId: room.id,
      roomName: room.name,
    });
  }

  return (
    <Link
      href={`/room/${room.id}`}
      onClick={handleClick}
      className="group relative overflow-hidden aspect-[3/4] block"
    >
      <Image
        src={room.image}
        alt={room.name}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-105"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
        <p className="text-white/50 text-[10px] tracking-[0.25em] uppercase mb-2">
          {room.itemCount} pieces
        </p>
        <h3 className="font-serif text-white text-xl font-medium mb-3">
          {room.name}
        </h3>
        <p className="text-white/60 text-xs leading-relaxed mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 line-clamp-2">
          {room.description}
        </p>
        <span className="inline-flex items-center gap-2 text-white/80 text-xs tracking-widest uppercase group-hover:text-amber-400 transition-colors">
          Shop Room
          <ArrowRight
            size={12}
            className="transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  );
}
