import React, { useState } from "react";
import Lightbox from "./Lightbox";

export default function PhotoGallery({ images }) {
  const [index, setIndex] = useState(null);
  if (!images || images.length === 0) return null;

  const nav = (dir) => setIndex((i) => (i + dir + images.length) % images.length);

  return (
    <>
      <div className="grid grid-cols-3 gap-2.5">
        {images.map((src, i) => (
          <button
            key={src + i}
            onClick={() => setIndex(i)}
            className={`relative overflow-hidden rounded-xl group ${i === 0 ? "col-span-2 row-span-2" : ""}`}
            style={{ aspectRatio: i === 0 ? "1" : "1" }}
          >
            <img
              src={src}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>
      <Lightbox images={images} index={index} onClose={() => setIndex(null)} onNav={nav} />
    </>
  );
}
