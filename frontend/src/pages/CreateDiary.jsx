import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ImagePlus, X, Plus, Bold, Italic, Heading2, Quote, Image as ImageIcon,
  CheckCircle2, GripVertical,
} from "lucide-react";
import Button from "../components/Button";
import { useApp } from "../context/AppContext";
import { TRIP_TYPES } from "../components/FilterBar";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&auto=format&fit=crop";

function Section({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-2xl border border-line p-6 sm:p-8">
      <h2 className="font-display text-xl text-ink">{title}</h2>
      {subtitle && <p className="text-sm text-muted mt-1 mb-5">{subtitle}</p>}
      <div className={subtitle ? "" : "mt-5"}>{children}</div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink/80 block mb-1.5">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full bg-paper border border-line rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-shadow";

export default function CreateDiary() {
  const navigate = useNavigate();
  const { saveDiaryDraft, showToast, isAuthed, login } = useApp();

  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [country, setCountry] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [tripType, setTripType] = useState("Solo");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [photos, setPhotos] = useState([]);
  const [story, setStory] = useState("");
  const [days, setDays] = useState([{ id: 1, title: "", text: "" }]);
  const [places, setPlaces] = useState([]);
  const [placeInput, setPlaceInput] = useState("");
  const [budget, setBudget] = useState({ accommodation: "", food: "", transport: "", activities: "", other: "" });
  const [tips, setTips] = useState([]);
  const [tipInput, setTipInput] = useState("");
  const [bestTime, setBestTime] = useState("");
  const [published, setPublished] = useState(false);
  const [errors, setErrors] = useState({});

  const coverInputRef = useRef(null);
  const photosInputRef = useRef(null);

  const handleFileToDataUrl = (file, cb) => {
    const reader = new FileReader();
    reader.onload = () => cb(reader.result);
    reader.readAsDataURL(file);
  };

  const onCoverSelect = (file) => {
    if (!file) return;
    handleFileToDataUrl(file, setCoverImage);
  };

  const onPhotosSelect = (fileList) => {
    Array.from(fileList).forEach((file) =>
      handleFileToDataUrl(file, (url) => setPhotos((p) => [...p, { id: Date.now() + Math.random(), url }]))
    );
  };

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "");
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };

  const addPlace = () => {
    if (placeInput.trim()) setPlaces([...places, placeInput.trim()]);
    setPlaceInput("");
  };

  const addTip = () => {
    if (tipInput.trim()) setTips([...tips, tipInput.trim()]);
    setTipInput("");
  };

  const addDay = () => setDays((d) => [...d, { id: Date.now(), title: "", text: "" }]);
  const removeDay = (id) => setDays((d) => d.filter((day) => day.id !== id));
  const updateDay = (id, key, value) =>
    setDays((d) => d.map((day) => (day.id === id ? { ...day, [key]: value } : day)));

  const buildDraft = (status) => ({
    id: `local-${Date.now()}`,
    title: title || "Untitled Journey",
    destination: destination || "Somewhere",
    country: country || "",
    authorId: "me",
    coverImage: coverImage || FALLBACK_COVER,
    coverHeight: 340,
    excerpt: story.slice(0, 140) || "A story still being written.",
    publishedAt: new Date().toISOString().slice(0, 10),
    travelDates: { start: startDate, end: endDate },
    duration: startDate && endDate ? `${Math.max(1, Math.round((new Date(endDate) - new Date(startDate)) / 86400000))} days` : "",
    tripType,
    tags,
    views: 0,
    likes: 0,
    saves: 0,
    status,
    bestTime,
    places,
    budget: Object.fromEntries(Object.entries(budget).map(([k, v]) => [k, Number(v) || 0])),
    tips,
    itinerary: days.map((d, i) => ({ day: i + 1, label: d.title || `Day ${i + 1}`, text: d.text })),
    highlight: null,
    days: days.map((d, i) => ({ day: i + 1, title: d.title || `Day ${i + 1}`, text: d.text, photos: [] })),
  });

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = "Give your story a title.";
    if (!destination.trim()) e.destination = "Where did you go?";
    if (!story.trim() && days.every((d) => !d.text.trim())) e.story = "Tell us a little about the trip.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSaveDraft = () => {
    saveDiaryDraft(buildDraft("draft"));
    showToast("Draft saved");
  };

  const handlePublish = () => {
    if (!isAuthed) login();
    if (!validate()) {
      showToast("A few details are missing", "info");
      return;
    }
    saveDiaryDraft(buildDraft("published"));
    setPublished(true);
  };

  if (published) {
    return (
      <div className="max-w-lg mx-auto px-5 py-28 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
          <div className="w-20 h-20 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={36} className="text-teal-600" />
          </div>
          <h1 className="font-display text-3xl text-ink mb-3">Your story is live</h1>
          <p className="text-muted mb-8">
            "{title}" has been published to Travel Diaries. Thank you for sharing your journey.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button variant="secondary" onClick={() => navigate("/my-diaries")}>
              View My Diaries
            </Button>
            <Button variant="primary" onClick={() => navigate("/explore")}>
              Explore More Stories
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14">
      <h1 className="font-display text-4xl sm:text-5xl text-ink">Tell us about your journey</h1>
      <p className="text-muted mt-3 text-lg mb-10">
        Turn your memories into a story someone else can experience.
      </p>

      <div className="space-y-6">
        <Section title="Basic Information">
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <Field label="Title">
                <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="A Weekend Above the Clouds" />
                {errors.title && <p className="text-xs text-clay-500 mt-1">{errors.title}</p>}
              </Field>
            </div>
            <Field label="Destination">
              <input className={inputClass} value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Manali" />
              {errors.destination && <p className="text-xs text-clay-500 mt-1">{errors.destination}</p>}
            </Field>
            <Field label="Country">
              <input className={inputClass} value={country} onChange={(e) => setCountry(e.target.value)} placeholder="India" />
            </Field>
            <Field label="Travel dates — start">
              <input type="date" className={inputClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Field>
            <Field label="Travel dates — end">
              <input type="date" className={inputClass} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Travel style">
                <div className="flex flex-wrap gap-2">
                  {TRIP_TYPES.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setTripType(t)}
                      className={`text-sm px-4 py-2 rounded-full border transition-colors ${
                        tripType === t ? "bg-teal-600 border-teal-600 text-paper" : "bg-paper border-line text-ink/75"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Tags">
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                    placeholder="mountains, weekend, friends..."
                  />
                  <Button type="button" variant="secondary" onClick={addTag}>Add</Button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {tags.map((t) => (
                      <span key={t} className="flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-3 py-1 rounded-full">
                        #{t}
                        <button onClick={() => setTags(tags.filter((x) => x !== t))} aria-label={`Remove ${t}`}>
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Cover Image" subtitle="This is the first thing readers will see.">
          <div
            onClick={() => coverInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onCoverSelect(e.dataTransfer.files?.[0]);
            }}
            className="relative rounded-xl border-2 border-dashed border-line hover:border-teal-400 transition-colors cursor-pointer overflow-hidden h-56 flex items-center justify-center bg-paper"
          >
            {coverImage ? (
              <img src={coverImage} alt="Cover preview" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="text-center text-muted">
                <ImagePlus size={26} className="mx-auto mb-2" />
                <p className="text-sm">Drag & drop, or click to upload a cover photo</p>
              </div>
            )}
            <input ref={coverInputRef} type="file" accept="image/*" hidden onChange={(e) => onCoverSelect(e.target.files?.[0])} />
          </div>
        </Section>

        <Section title="Photos" subtitle="Add a few more moments from the trip.">
          <div className="flex flex-wrap gap-3">
            {photos.map((p) => (
              <div key={p.id} className="relative w-24 h-24 rounded-lg overflow-hidden group">
                <img src={p.url} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => setPhotos(photos.filter((x) => x.id !== p.id))}
                  className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
            <button
              onClick={() => photosInputRef.current?.click()}
              className="w-24 h-24 rounded-lg border-2 border-dashed border-line hover:border-teal-400 flex items-center justify-center text-muted"
            >
              <Plus size={20} />
            </button>
            <input ref={photosInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => onPhotosSelect(e.target.files)} />
          </div>
        </Section>

        <Section title="Story" subtitle="What happened? How did it feel?">
          <div className="flex items-center gap-1 mb-3 text-muted">
            {[Bold, Italic, Heading2, Quote, ImageIcon].map((Icon, i) => (
              <button key={i} type="button" className="w-8 h-8 rounded-md hover:bg-paper flex items-center justify-center">
                <Icon size={15} />
              </button>
            ))}
          </div>
          <textarea
            className={`${inputClass} min-h-[160px] leading-relaxed resize-y`}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="Start writing your story..."
          />
          {errors.story && <p className="text-xs text-clay-500 mt-1">{errors.story}</p>}
        </Section>

        <Section title="Day-by-Day Journey">
          <div className="space-y-5">
            {days.map((day, i) => (
              <div key={day.id} className="rounded-xl border border-line p-4 bg-paper/60">
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-2 text-sm font-medium text-ink/70">
                    <GripVertical size={14} className="text-muted" /> Day {i + 1}
                  </span>
                  {days.length > 1 && (
                    <button onClick={() => removeDay(day.id)} className="text-xs text-muted hover:text-clay-500">
                      Remove
                    </button>
                  )}
                </div>
                <input
                  className={`${inputClass} mb-2`}
                  placeholder="The journey begins"
                  value={day.title}
                  onChange={(e) => updateDay(day.id, "title", e.target.value)}
                />
                <textarea
                  className={`${inputClass} min-h-[90px]`}
                  placeholder="What happened this day..."
                  value={day.text}
                  onChange={(e) => updateDay(day.id, "text", e.target.value)}
                />
              </div>
            ))}
          </div>
          <button onClick={addDay} className="mt-4 flex items-center gap-1.5 text-sm text-teal-600 font-medium hover:text-teal-700">
            <Plus size={15} /> Add another day
          </button>
        </Section>

        <Section title="Places Visited">
          <div className="flex gap-2">
            <input
              className={inputClass}
              value={placeInput}
              onChange={(e) => setPlaceInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addPlace())}
              placeholder="Mall Road"
            />
            <Button type="button" variant="secondary" onClick={addPlace}>Add</Button>
          </div>
          {places.length > 0 && (
            <ul className="flex flex-wrap gap-2 mt-3">
              {places.map((p) => (
                <li key={p} className="flex items-center gap-1 text-xs bg-paper border border-line px-3 py-1.5 rounded-full">
                  {p}
                  <button onClick={() => setPlaces(places.filter((x) => x !== p))}><X size={11} /></button>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Budget" subtitle="Optional — helps other travelers plan.">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Object.keys(budget).map((key) => (
              <Field key={key} label={key.charAt(0).toUpperCase() + key.slice(1)}>
                <input
                  type="number"
                  className={inputClass}
                  value={budget[key]}
                  onChange={(e) => setBudget({ ...budget, [key]: e.target.value })}
                  placeholder="0"
                />
              </Field>
            ))}
          </div>
        </Section>

        <Section title="Travel Tips">
          <div className="flex gap-2">
            <input
              className={inputClass}
              value={tipInput}
              onChange={(e) => setTipInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTip())}
              placeholder="Start early for mountain viewpoints"
            />
            <Button type="button" variant="secondary" onClick={addTip}>Add</Button>
          </div>
          {tips.length > 0 && (
            <ul className="mt-3 space-y-2">
              {tips.map((t) => (
                <li key={t} className="flex items-center justify-between text-sm bg-paper border border-line px-3 py-2 rounded-lg">
                  {t}
                  <button onClick={() => setTips(tips.filter((x) => x !== t))}><X size={13} /></button>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Best Time to Visit">
          <input className={inputClass} value={bestTime} onChange={(e) => setBestTime(e.target.value)} placeholder="March to June" />
        </Section>
      </div>

      <div className="sticky bottom-4 mt-10 bg-white/95 backdrop-blur-sm border border-line rounded-2xl shadow-lift p-4 flex flex-wrap items-center justify-end gap-3">
        <Button variant="ghost" onClick={handleSaveDraft}>Save Draft</Button>
        <Button variant="secondary" onClick={() => showToast("Preview coming right up", "info")}>Preview</Button>
        <Button variant="amber" onClick={handlePublish}>Publish Diary</Button>
      </div>
    </div>
  );
}
