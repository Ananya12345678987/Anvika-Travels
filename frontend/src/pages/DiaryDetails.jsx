import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Share2, Calendar, Clock, Wallet, Tag as TagIcon } from "lucide-react";
import LikeButton from "../components/LikeButton";
import SaveButton from "../components/SaveButton";
import ShareModal from "../components/ShareModal";
import AuthorCard from "../components/AuthorCard";
import Timeline from "../components/Timeline";
import BudgetCard from "../components/BudgetCard";
import TravelTipCard from "../components/TravelTipCard";
import PhotoGallery from "../components/PhotoGallery";
import CommentSection from "../components/CommentSection";
import DiaryMasonryGrid from "../components/DiaryMasonryGrid";
import EmptyState from "../components/EmptyState";
import { CardSkeleton } from "../components/LoadingSkeleton";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import { GUEST, normalizeDiary } from "../utils/mappers";
import { formatDateShort, formatCompactNumber } from "../utils/format";
import { Compass } from "lucide-react";

export default function DiaryDetails() {
  const { id } = useParams();
  const { allDiaries, currentUser } = useApp();
  const [shareOpen, setShareOpen] = useState(false);
  const [rawDiary, setRawDiary] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ok | missing

  // Fetching a single diary also counts one view on the server.
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    api
      .get(`/diaries/${id}`)
      .then((d) => {
        if (cancelled) return;
        setRawDiary(d);
        setStatus("ok");
      })
      .catch(() => !cancelled && setStatus("missing"));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const diary = useMemo(() => normalizeDiary(rawDiary, currentUser.id), [rawDiary, currentUser.id]);

  if (status === "loading") {
    return (
      <div className="max-w-3xl mx-auto px-5 py-16" aria-busy="true">
        <CardSkeleton height={320} />
      </div>
    );
  }

  if (status === "missing" || !diary) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24">
        <EmptyState
          icon={Compass}
          title="This story wandered off"
          text="We couldn't find the diary you were looking for."
          action={
            <Link to="/explore" className="text-teal-600 font-medium">
              Back to Explore
            </Link>
          }
        />
      </div>
    );
  }

  const author = diary.author || GUEST;

  const allPhotos = [...(diary.days || []).flatMap((d) => d.photos || []), ...(diary.gallery || [])];
  const related = allDiaries
    .filter((d) => d.id !== diary.id && d.destination === diary.destination)
    .slice(0, 4);

  return (
    <div>
      {/* HEADER */}
      <div className="relative h-[52vh] min-h-[360px] max-h-[560px] w-full overflow-hidden">
        <img src={diary.coverImage} alt={diary.title} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 pb-10 w-full text-paper">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="flex items-center gap-1.5 text-sm text-white/85 mb-3">
                <MapPin size={14} />
                {diary.destination}, {diary.country}
              </div>
              <h1 className="font-display text-3xl sm:text-5xl leading-tight max-w-2xl">{diary.title}</h1>
              <div className="flex items-center gap-3 mt-5">
                <img src={author.avatar} alt={author.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-white/40" />
                <div>
                  <p className="text-sm font-medium">by {author.name}</p>
                  {diary.travelDates?.start && diary.travelDates?.end && (
                    <p className="text-xs text-white/70">
                      {formatDateShort(diary.travelDates.start)} — {formatDateShort(diary.travelDates.end)}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        {/* ACTIONS BAR */}
        <div className="flex items-center justify-between -mt-6 relative z-10 bg-white rounded-2xl shadow-soft border border-line px-5 py-3 mb-10">
          <div className="flex items-center gap-5">
            <LikeButton diaryId={diary.id} baseLikes={diary.likes} size="md" />
            <SaveButton diaryId={diary.id} size="md" />
            <button
              onClick={() => setShareOpen(true)}
              className="flex items-center gap-1.5 text-sm text-ink/70 hover:text-teal-600 transition-colors"
              aria-label="Share this diary"
            >
              <Share2 size={17} strokeWidth={1.8} />
            </button>
          </div>
          <p className="text-xs text-muted">{formatCompactNumber(diary.views)} views</p>
        </div>

        {/* TRIP INFO */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12 text-sm">
          <div className="flex items-start gap-2.5">
            <Calendar size={16} className="text-teal-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-muted text-xs">Duration</p>
              <p className="text-ink font-medium">{diary.duration}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <TagIcon size={16} className="text-teal-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-muted text-xs">Travel style</p>
              <p className="text-ink font-medium">{diary.tripType}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock size={16} className="text-teal-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-muted text-xs">Best time</p>
              <p className="text-ink font-medium line-clamp-2">{diary.bestTime}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Wallet size={16} className="text-teal-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-muted text-xs">Places visited</p>
              <p className="text-ink font-medium line-clamp-2">{(diary.places || []).join(", ")}</p>
            </div>
          </div>
        </div>

        {/* STORY */}
        <div className="max-w-prose2 mx-auto">
          {diary.story && (
            <section className="mb-14">
              <p className="text-ink/80 leading-[1.85] whitespace-pre-line">{diary.story}</p>
            </section>
          )}
          {(diary.days || []).map((section, i) => (
            <motion.section
              key={i}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
              className="mb-14"
            >
              <h2 className="font-display text-2xl sm:text-3xl text-ink mb-1">
                Day {section.day} — {section.title}
              </h2>
              <p className="text-ink/80 leading-[1.85] mt-4 whitespace-pre-line">{section.text}</p>
              {section.photos && section.photos.length > 0 && (
                <div className={`grid gap-3 mt-6 ${section.photos.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                  {section.photos.map((p, j) => (
                    <img
                      key={j}
                      src={p}
                      alt=""
                      loading="lazy"
                      className="rounded-2xl w-full h-64 object-cover"
                    />
                  ))}
                </div>
              )}
            </motion.section>
          ))}

          {diary.highlight && (
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
              className="mb-14 border-l-2 border-amber-400 pl-6"
            >
              <h2 className="font-display text-2xl text-ink mb-3">{diary.highlight.title}</h2>
              <p className="text-ink/80 italic leading-[1.85]">{diary.highlight.text}</p>
            </motion.section>
          )}
        </div>

        {/* GALLERY */}
        {allPhotos.length > 0 && (
          <div className="mb-14">
            <h2 className="font-display text-2xl text-ink mb-5">Photo Gallery</h2>
            <PhotoGallery images={allPhotos} />
          </div>
        )}

        {/* ITINERARY + BUDGET/TIPS */}
        <div className="grid md:grid-cols-[1.1fr,0.9fr] gap-10 mb-14">
          <div>
            <h2 className="font-display text-2xl text-ink mb-6">The Journey, Day by Day</h2>
            <Timeline items={diary.itinerary} />
          </div>
          <div className="space-y-6">
            <BudgetCard budget={diary.budget} />
            <TravelTipCard tips={diary.tips} />
          </div>
        </div>

        {/* AUTHOR */}
        <div className="mb-14">
          <h2 className="font-display text-2xl text-ink mb-5">About the Author</h2>
          <AuthorCard author={author} />
        </div>

        {/* COMMENTS */}
        <div className="mb-16 max-w-prose2">
          <CommentSection diaryId={diary.id} />
        </div>
      </div>

      {/* RELATED */}
      {related.length > 0 && (
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
          <h2 className="font-display text-2xl sm:text-3xl text-ink mb-6">
            More stories from {diary.destination}
          </h2>
          <DiaryMasonryGrid diaries={related} />
        </div>
      )}

      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} title={diary.title} />
    </div>
  );
}
