import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&auto=format&fit=crop";

export default function DestinationCard({ destination, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
    >
      <Link
        to={`/explore?destination=${encodeURIComponent(destination.name)}`}
        className="group block relative rounded-2xl overflow-hidden aspect-[4/5] shadow-soft hover:shadow-lift transition-shadow duration-300"
      >
        <img
          src={destination.image}
          alt={`${destination.name}, ${destination.country}`}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMG;
          }}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
          <p className="text-xs uppercase tracking-wide text-white/70 mb-1">{destination.country}</p>
          <h3 className="font-display text-2xl">{destination.name}</h3>
          <p className="text-xs text-white/80 mt-1">{destination.stories} stories</p>
        </div>
      </Link>
    </motion.div>
  );
}
