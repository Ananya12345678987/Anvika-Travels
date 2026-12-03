import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ImagePlus, X, Plus, Bold, Italic, Heading2, Quote, Image as ImageIcon,
  CheckCircle2, GripVertical, ArrowLeft, ArrowRight, Star,
} from "lucide-react";
import Button from "../components/Button";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import { storedPath } from "../utils/mappers";
import { TRIP_TYPES } from "../components/FilterBar";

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

const COVER_HEIGHTS = [300, 340, 380, 420, 460];
const EMPTY_BUDGET = { accommodation: "", food: "", transport: "", activities: "", other: "" };

export default function CreateDiary() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const { myDiaries, createDiary, updateDiary, showToast } = useApp();

  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [country, setCountry] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [tripType, setTripType] = useState("Solo");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  // cover = { file, url }: `file` is a new upload, `url` is a preview or an already-saved image
  const [cover, setCover] = useState({ file: null, url: "" });
  const [photos, setPhotos] = useState([]); // [{ id, file, url }]
  const [story, setStory] = useState("");
  const [days, setDays] = useState([{ id: 1, title: "", text: "" }]);
  const [places, setPlaces] = useState([]);
  const [placeInput, setPlaceInput] = useState("");
  const [budget, setBudget] = useState(EMPTY_BUDGET);
  const [tips, setTips] = useState([]);
  const [tipInput, setTipInput] = useState("");
  const [bestTime, setBestTime] = useState("");

  const [savedId, setSavedId] = useState(editId); // set once the diary exists on the server
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);
  const [errors, setErrors] = useState({});

  const coverInputRef = useRef(null);
  const photosInputRef = useRef(null);
  const prefilledFor = useRef(null);

  /* ---------- edit mode: fill the form from the existing diary ---------- */
  const existing = editId ? myDiaries.find((d) => d.id === editId) : null;
  useEffect(() => {
    if (!existing || prefilledFor.current === existing.id) return;
    prefilledFor.current = existing.id;
    setTitle(existing.title || "");
    setDestination(existing.destination || "");
    setCountry(existing.country || "");
    setStartDate(existing.travelDates?.start || "");
    setEndDate(existing.travelDates?.end || "");
    setTripType(existing.tripType || "Solo");
    setTags(existing.tags || []);
    setCover({ file: null, url: existing.coverImage || "" });
    setPhotos((existing.gallery || []).map((url, i) => ({ id: `g${i}`, file: null, url })));
    setStory(existing.story || "");
    setDays(
      existing.days?.length
        ? existing.days.map((d, i) => ({ id: i + 1, title: d.title || "", text: d.text || "" }))
        : [{ id: 1, title: "", text: "" }]
    );
    setPlaces(existing.places || []);
    setBudget({ ...EMPTY_BUDGET, ...Object.fromEntries(Object.entries(existing.budget || {}).map(([k, v]) => [k, v || ""])) });
    setTips(existing.tips || []);
    setBestTime(existing.bestTime || "");
  }, [existing]);

  /* ---------- images ---------- */
  const onCoverSelect = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setCover({ file, url: URL.createObjectURL(file) });
  };

  const onPhotosSelect = (fileList) => {
    const added = Array.from(fileList)
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({ id: `${Date.now()}-${Math.random()}`, file, url: URL.createObjectURL(file) }));
    setPhotos((p) => [...p, ...added]);
  };

  const movePhoto = (index, dir) =>
    setPhotos((p) => {
      const next = [...p];
      const target = index + dir;
      if (target < 0 || target >= next.length) return p;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  /* ---------- small list editors ---------- */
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

  /* ---------- saving ---------- */
  const validateForPublish = () => {
    const e = {};
    if (!title.trim()) e.title = "Give your story a title.";
    if (!destination.trim()) e.destination = "Where did you go?";
    if (!story.trim() && days.every((d) => !d.text.trim())) e.story = "Tell us a little about the trip.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Uploads any new images first, then returns the data the backend expects.
  const buildPayload = async (status) => {
    let coverImage = storedPath(cover.url);
    if (cover.file) {
      const body = new FormData();
      body.append("image", cover.file);
      coverImage = (await api.post("/upload/single", body)).url;
    }

    const newFiles = photos.filter((p) => p.file);
    let uploaded = [];
    if (newFiles.length) {
      const body = new FormData();
      newFiles.forEach((p) => body.append("images", p.file));
      uploaded = (await api.post("/upload/multiple", body)).urls;
    }
    let next = 0;
    const gallery = photos.map((p) => (p.file ? uploaded[next++] : storedPath(p.url)));

    const keptDays = days.filter((d) => d.title.trim() || d.text.trim());
    const diffDays =
      startDate && endDate ? Math.max(1, Math.round((new Date(endDate) - new Date(startDate)) / 86400000) + 1) : null;
    const firstText = story.trim() || keptDays.find((d) => d.text.trim())?.text.trim() || "";

    return {
      title: title.trim() || "Untitled Journey",
      destination: destination.trim() || "Somewhere",
      country: country.trim(),
      travelDates: { start: startDate, end: endDate },
      duration: diffDays ? `${diffDays} day${diffDays > 1 ? "s" : ""}` : "",
      tripType,
      tags,
      coverImage,
      coverHeight: COVER_HEIGHTS[title.length % COVER_HEIGHTS.length],
      gallery,
      story: story.trim(),
      excerpt: firstText.slice(0, 140) || "A story still being written.",
      bestTime: bestTime.trim(),
      places,
      budget: Object.fromEntries(Object.entries(budget).map(([k, v]) => [k, Number(v) || 0])),
      tips,
      itinerary: keptDays.map((d, i) => ({ day: i + 1, label: d.title || `Day ${i + 1}`, text: d.text })),
      days: keptDays.map((d, i) => ({ day: i + 1, title: d.title || `Day ${i + 1}`, text: d.text, photos: [] })),
      status,
    };
  };

  // Creates the diary the first time, updates it afterwards.
  const save = async (status) => {
    const payload = await buildPayload(status);
    if (savedId) {
      await updateDiary(savedId, payload);
      return savedId;
    }
    const created = await createDiary(payload);
    setSavedId(created._id);
    return created._id;
  };

  const handleSaveDraft = async () => {
    setBusy(true);
    try {
      await save("draft");
      showToast("Draft saved");
    } catch (err) {
      showToast(err.message, "info");
    } finally {
      setBusy(false);
    }
  };

  // Editing a published story must never quietly turn it back into a draft.
  const keepStatus = existing?.status === "published" ? "published" : "draft";

  const handlePreview = async () => {
    setBusy(true);
    try {
      const id = await save(keepStatus);
      navigate(`/diary/${id}`);
    } catch (err) {
      showToast(err.message, "info");
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    if (!validateForPublish()) {
      showToast("A few details are missing", "info");
      return;
    }
    setBusy(true);
    try {
      await save("published");
      setPublished(true);
    } catch (err) {
      showToast(err.message, "info");
    } finally {
      setBusy(false);
    }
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
            <Button variant="primary" onClick={() => navigate(`/diary/${savedId}`)}>
              Read It
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14">
      <h1 className="font-display text-4xl sm:text-5xl text-ink">
        {editId ? "Edit your story" : "Tell us about your journey"}
      </h1>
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
            <Field label="Travel dates: start">
              <input type="date" className={inputClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Field>
            <Field label="Travel dates: end">
              <input type="date" className={inputClass} value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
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
                        <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} aria-label={`Remove ${t}`}>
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
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && coverInputRef.current?.click()}
            className="relative rounded-xl border-2 border-dashed border-line hover:border-teal-400 transition-colors cursor-pointer overflow-hidden h-56 flex items-center justify-center bg-paper"
          >
            {cover.url ? (
              <img src={cover.url} alt="Cover preview" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="text-center text-muted">
                <ImagePlus size={26} className="mx-auto mb-2" />
                <p className="text-sm">Drag & drop, or click to upload a cover photo</p>
              </div>
            )}
            <input ref={coverInputRef} type="file" accept="image/*" hidden onChange={(e) => onCoverSelect(e.target.files?.[0])} />
          </div>
        </Section>

        <Section title="Photos" subtitle="Add more moments from the trip. Use the arrows to reorder.">
          <div className="flex flex-wrap gap-3">
            {photos.map((p, i) => (
              <div key={p.id} className="relative w-28 h-28 rounded-lg overflow-hidden group">
                <img src={p.url} alt={`Trip photo ${i + 1}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex flex-col items-center justify-between p-1.5">
                  <button
                    type="button"
                    onClick={() => setPhotos(photos.filter((x) => x.id !== p.id))}
                    className="self-end w-5 h-5 bg-white/90 rounded-full flex items-center justify-center"
                    aria-label="Remove photo"
                  >
                    <X size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCover({ file: p.file, url: p.url })}
                    className="text-[10px] bg-white/90 rounded-full px-2 py-0.5 flex items-center gap-1"
                  >
                    <Star size={10} /> Cover
                  </button>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => movePhoto(i, -1)} className="w-5 h-5 bg-white/90 rounded-full flex items-center justify-center" aria-label="Move earlier">
                      <ArrowLeft size={11} />
                    </button>
                    <button type="button" onClick={() => movePhoto(i, 1)} className="w-5 h-5 bg-white/90 rounded-full flex items-center justify-center" aria-label="Move later">
                      <ArrowRight size={11} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => photosInputRef.current?.click()}
              className="w-28 h-28 rounded-lg border-2 border-dashed border-line hover:border-teal-400 flex items-center justify-center text-muted"
              aria-label="Add photos"
            >
              <Plus size={20} />
            </button>
            <input ref={photosInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => { onPhotosSelect(e.target.files); e.target.value = ""; }} />
          </div>
        </Section>

        <Section title="Story" subtitle="What happened? How did it feel?">
          <div className="flex items-center gap-1 mb-3 text-muted">
            {[Bold, Italic, Heading2, Quote, ImageIcon].map((Icon, i) => (
              <button key={i} type="button" className="w-8 h-8 rounded-md hover:bg-paper flex items-center justify-center" tabIndex={-1} aria-hidden="true">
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
                    <button type="button" onClick={() => removeDay(day.id)} className="text-xs text-muted hover:text-clay-500">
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
          <button type="button" onClick={addDay} className="mt-4 flex items-center gap-1.5 text-sm text-teal-600 font-medium hover:text-teal-700">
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
                  <button type="button" onClick={() => setPlaces(places.filter((x) => x !== p))} aria-label={`Remove ${p}`}><X size={11} /></button>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Budget" subtitle="Optional. Helps other travelers plan.">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Object.keys(budget).map((key) => (
              <Field key={key} label={key.charAt(0).toUpperCase() + key.slice(1)}>
                <input
                  type="number"
                  min="0"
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
                  <button type="button" onClick={() => setTips(tips.filter((x) => x !== t))} aria-label="Remove tip"><X size={13} /></button>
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
        {keepStatus === "draft" && (
          <Button variant="ghost" onClick={handleSaveDraft} disabled={busy}>Save Draft</Button>
        )}
        <Button variant="secondary" onClick={handlePreview} disabled={busy}>Preview</Button>
        <Button variant="amber" onClick={handlePublish} disabled={busy}>
          {busy ? "Saving..." : keepStatus === "published" ? "Update Diary" : "Publish Diary"}
        </Button>
      </div>
    </div>
  );
}
