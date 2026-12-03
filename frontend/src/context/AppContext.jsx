import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken } from "../utils/api";
import { GUEST, normalizeDiary, normalizeUser } from "../utils/mappers";

const AppContext = createContext(null);

let toastId = 0;

// Add the id to the list if missing, remove it if present.
const flipId = (list, id) => {
  const ids = (list || []).map(String);
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(getToken()));
  const [followingIds, setFollowingIds] = useState([]);

  // Raw documents exactly as the backend sends them. Everything the UI shows
  // (allDiaries, likedIds...) is derived from these below.
  const [rawDiaries, setRawDiaries] = useState([]);
  const [rawMine, setRawMine] = useState([]);
  const [diariesLoading, setDiariesLoading] = useState(true);

  const [toasts, setToasts] = useState([]);

  /* ---------- toasts ---------- */
  const showToast = useCallback((message, type = "success") => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((toast) => toast.id !== id)), 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((t) => t.filter((toast) => toast.id !== id));
  }, []);

  /* ---------- auth ---------- */
  const loadMe = useCallback(async () => {
    try {
      const me = await api.get("/auth/me");
      setUser(normalizeUser(me));
      setFollowingIds((me.following || []).map(String));
    } catch {
      // Token missing, expired or invalid: treat as logged out.
      setToken(null);
      setUser(null);
      setFollowingIds([]);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (getToken()) loadMe();
  }, [loadMe]);

  const login = useCallback(
    async (email, password) => {
      const res = await api.post("/auth/login", { email, password });
      setToken(res.token);
      await loadMe();
    },
    [loadMe]
  );

  const register = useCallback(
    async (payload) => {
      const res = await api.post("/auth/register", payload);
      setToken(res.token);
      await loadMe();
    },
    [loadMe]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setFollowingIds([]);
    setRawMine([]);
    showToast("You've been logged out", "info");
  }, [showToast]);

  const updateProfile = useCallback(async (changes) => {
    const me = await api.put("/users/me", changes);
    setUser(normalizeUser(me));
    return me;
  }, []);

  /* ---------- diaries ---------- */
  const loadDiaries = useCallback(async () => {
    try {
      setRawDiaries(await api.get("/diaries"));
    } catch (err) {
      console.error("Could not load diaries:", err.message);
    } finally {
      setDiariesLoading(false);
    }
  }, []);

  const loadMine = useCallback(async () => {
    try {
      setRawMine(await api.get("/diaries/mine"));
    } catch (err) {
      console.error("Could not load your diaries:", err.message);
    }
  }, []);

  useEffect(() => {
    loadDiaries();
  }, [loadDiaries]);

  useEffect(() => {
    if (user) loadMine();
    else setRawMine([]);
  }, [user, loadMine]);

  const myId = user?.id;

  const allDiaries = useMemo(() => rawDiaries.map((d) => normalizeDiary(d, myId)), [rawDiaries, myId]);
  const myDiaries = useMemo(() => rawMine.map((d) => normalizeDiary(d, myId)), [rawMine, myId]);

  const likedIds = useMemo(
    () => (myId ? rawDiaries.filter((d) => (d.likes || []).map(String).includes(myId)).map((d) => d._id) : []),
    [rawDiaries, myId]
  );
  const savedIds = useMemo(
    () => (myId ? rawDiaries.filter((d) => (d.saves || []).map(String).includes(myId)).map((d) => d._id) : []),
    [rawDiaries, myId]
  );

  // Optimistic toggle: update the screen immediately, undo if the server says no.
  const toggleOnDiary = useCallback(
    async (diaryId, field, endpoint) => {
      const flip = () =>
        setRawDiaries((prev) =>
          prev.map((d) => (d._id === diaryId ? { ...d, [field]: flipId(d[field], myId) } : d))
        );
      flip();
      try {
        await api.post(`/diaries/${diaryId}/${endpoint}`);
        return true;
      } catch (err) {
        flip();
        showToast(err.message, "info");
        return false;
      }
    },
    [myId, showToast]
  );

  const toggleLike = useCallback(
    (diaryId) => {
      if (!user) return showToast("Log in to like stories", "info");
      return toggleOnDiary(diaryId, "likes", "like");
    },
    [user, toggleOnDiary, showToast]
  );

  const toggleSave = useCallback(
    async (diaryId) => {
      if (!user) return showToast("Log in to save stories", "info");
      const wasSaved = savedIds.includes(diaryId);
      const ok = await toggleOnDiary(diaryId, "saves", "save");
      if (ok) showToast(wasSaved ? "Removed from Saved" : "Saved to your collection", "info");
    },
    [user, savedIds, toggleOnDiary, showToast]
  );

  const toggleFollow = useCallback(
    async (userId) => {
      if (!user) return showToast("Log in to follow travelers", "info");
      const was = followingIds.includes(userId);
      setFollowingIds((p) => (was ? p.filter((x) => x !== userId) : [...p, userId]));
      try {
        await api.post(`/users/${userId}/follow`);
      } catch (err) {
        setFollowingIds((p) => (was ? [...p, userId] : p.filter((x) => x !== userId)));
        showToast(err.message, "info");
      }
    },
    [user, followingIds, showToast]
  );

  const createDiary = useCallback(
    async (payload) => {
      const diary = await api.post("/diaries", payload);
      await Promise.all([loadMine(), loadDiaries()]);
      return diary;
    },
    [loadMine, loadDiaries]
  );

  const updateDiary = useCallback(
    async (id, payload) => {
      const diary = await api.put(`/diaries/${id}`, payload);
      await Promise.all([loadMine(), loadDiaries()]);
      return diary;
    },
    [loadMine, loadDiaries]
  );

  const deleteDiary = useCallback(
    async (id) => {
      await api.delete(`/diaries/${id}`);
      setRawMine((p) => p.filter((d) => d._id !== id));
      setRawDiaries((p) => p.filter((d) => d._id !== id));
      showToast("Diary deleted", "info");
    },
    [showToast]
  );

  const value = useMemo(
    () => ({
      // auth
      isAuthed: Boolean(user),
      authLoading,
      currentUser: user || GUEST,
      login,
      register,
      logout,
      updateProfile,
      // diaries
      allDiaries,
      myDiaries,
      diariesLoading,
      reloadDiaries: loadDiaries,
      likedIds,
      savedIds,
      followingIds,
      toggleLike,
      toggleSave,
      toggleFollow,
      createDiary,
      updateDiary,
      deleteDiary,
      // toasts
      toasts,
      showToast,
      dismissToast,
    }),
    [
      user, authLoading, login, register, logout, updateProfile,
      allDiaries, myDiaries, diariesLoading, loadDiaries, likedIds, savedIds, followingIds,
      toggleLike, toggleSave, toggleFollow, createDiary, updateDiary, deleteDiary,
      toasts, showToast, dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
