import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Compass, PenLine } from "lucide-react";
import Button from "../components/Button";
import DiaryCard from "../components/DiaryCard";
import DestinationCard from "../components/DestinationCard";
import { MasonrySkeleton } from "../components/LoadingSkeleton";
import { useApp } from "../context/AppContext";
import { destinations } from "../data/destinations";

export default function Home() {
  const { allDiaries, diariesLoading } = useApp();
  const featured = allDiaries.slice(0, 8);
  const topDestinations = destinations.slice(0, 6);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-16 grid lg:grid-cols-[1.05fr,0.95fr] gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-sm text-amber-600 font-medium mb-4 flex items-center gap-2">
              <Compass size={15} /> A home for the stories you keep telling
            </p>
            <h1 className="font-display text-[2.6rem] sm:text-6xl leading-[1.06] text-ink">
              Every journey has a story worth remembering.
            </h1>
            <p className="text-muted text-lg mt-6 max-w-lg leading-relaxed">
              Discover real moments, unforgettable journeys, and beautiful memories shared by
              travelers around the world.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-9">
              <Button as={Link} to="/explore" variant="primary" size="lg">
                Explore Diaries <ArrowRight size={16} />
              </Button>
              <Button as={Link} to="/create" variant="secondary" size="lg">
                <PenLine size={16} /> Share Your Story
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative grid grid-cols-[1.2fr,0.8fr] gap-3 h-[420px] sm:h-[500px]"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="relative rounded-2xl overflow-hidden shadow-lift"
            >
              <img
                src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&auto=format&fit=crop"
                alt="Mountain valley at golden hour"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <div className="flex flex-col gap-3">
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="relative rounded-2xl overflow-hidden shadow-lift flex-1"
              >
                <img
                  src="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=700&auto=format&fit=crop"
                  alt="Paris rooftops"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative rounded-2xl overflow-hidden shadow-lift flex-1"
              >
                <img
                  src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=700&auto=format&fit=crop"
                  alt="Goa beach at sunset"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURED STORIES */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <div className="flex items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-ink">Stories worth getting lost in</h2>
            <p className="text-muted mt-2">A handful of journeys our travelers can't stop thinking about.</p>
          </div>
          <Link
            to="/explore"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-teal-600 hover:text-teal-700 shrink-0"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {diariesLoading ? (
          <MasonrySkeleton count={8} />
        ) : featured.length === 0 ? (
          <p className="text-muted py-10">No stories yet. Be the first to share one.</p>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5">
            {featured.map((diary, i) => (
              <DiaryCard diary={diary} key={diary.id} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="flex items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-ink">Where the stories happen</h2>
            <p className="text-muted mt-2">Pick a place, and see where it takes you.</p>
          </div>
          <Link
            to="/destinations"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-teal-600 hover:text-teal-700 shrink-0"
          >
            All destinations <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {topDestinations.map((d, i) => (
            <DestinationCard destination={d} key={d.id} index={i} />
          ))}
        </div>
      </section>

      {/* CTA STRIP */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="relative rounded-[2rem] overflow-hidden bg-teal-700 px-8 sm:px-16 py-16 text-center">
          <div className="absolute inset-0 opacity-25">
            <img
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&auto=format&fit=crop"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-[2.6rem] text-paper max-w-2xl mx-auto leading-tight">
              Some journeys become memories we never stop talking about.
            </h2>
            <p className="text-teal-100 mt-4 max-w-md mx-auto">
              Turn yours into a story someone else can experience.
            </p>
            <Button as={Link} to="/create" variant="amber" size="lg" className="mt-8">
              <PenLine size={16} /> Start Writing
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
