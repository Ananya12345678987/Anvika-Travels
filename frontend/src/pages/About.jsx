import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Feather, Users, BookHeart } from "lucide-react";
import Button from "../components/Button";

const pillars = [
  {
    icon: Feather,
    title: "Storytelling first",
    text: "We built Travel Diaries around the story, not the star rating. Every trip is a chapter, not a checklist.",
  },
  {
    icon: Users,
    title: "A real community",
    text: "Thousands of travelers read, comment on, and save each other's journeys — no algorithms deciding what matters.",
  },
  {
    icon: BookHeart,
    title: "Memories that last",
    text: "Your diary stays exactly as you wrote it, ready to reread years later, exactly as you remember it.",
  },
];

export default function About() {
  return (
    <div>
      <section className="max-w-4xl mx-auto px-5 sm:px-8 pt-16 pb-10 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-display text-4xl sm:text-6xl text-ink leading-tight"
        >
          Travel is more than the places we visit.
        </motion.h1>
        <p className="text-muted text-lg mt-6 max-w-xl mx-auto">
          It's the fog on a mountain morning, a stranger's kindness, the meal you still think about.
          Travel Diaries exists to hold onto those moments — and share them with people who'll understand.
        </p>
      </section>

      <section className="relative h-[46vh] min-h-[320px] max-h-[440px] my-10">
        <img
          src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&auto=format&fit=crop"
          alt="A traveler looking out over misty mountains"
          className="w-full h-full object-cover"
        />
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-14 grid md:grid-cols-3 gap-8">
        {pillars.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <div className="w-11 h-11 rounded-full bg-amber-50 flex items-center justify-center mb-4">
              <p.icon size={20} className="text-amber-500" strokeWidth={1.7} />
            </div>
            <h3 className="font-display text-xl text-ink mb-2">{p.title}</h3>
            <p className="text-muted text-sm leading-relaxed">{p.text}</p>
          </motion.div>
        ))}
      </section>

      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-14 grid sm:grid-cols-2 gap-10 items-center">
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&auto=format&fit=crop"
          alt="A journal and camera on a wooden table"
          className="rounded-2xl w-full h-72 object-cover"
        />
        <div>
          <h2 className="font-display text-3xl text-ink mb-4">Why we started this</h2>
          <p className="text-ink/80 leading-relaxed">
            Most travel platforms are built for planning trips, not remembering them. We wanted a
            place where the story mattered as much as the itinerary — somewhere a fog-covered
            morning in Manali or a quiet café in Pondicherry could live on, written the way it
            actually felt, not squeezed into a five-star rating.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-8 pb-24 text-center">
        <h2 className="font-display text-3xl text-ink mb-4">Have a story to tell?</h2>
        <p className="text-muted mb-7">Your next journey deserves to be remembered too.</p>
        <Button as={Link} to="/create" variant="primary" size="lg">
          Share Your Story
        </Button>
      </section>
    </div>
  );
}
