import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { diaries as seedDiaries } from "../data/diaries";
import { initialComments } from "../data/comments";
import { currentUser } from "../data/users";

const AppContext = createContext(null);

let toastId = 0;

export function AppProvider({ children }) {
  const [isAuthed, setIsAuthed] = useLocalStorage("td_authed", false);
  const [likedIds, setLikedIds] = useLocalStorage("td_liked", []);
  const [savedIds, setSavedIds] = useLocalStorage("td_saved", []);
  const [followingIds, setFollowingIds] = useLocalStorage("td_following", []);
  const [comments, setComments] = useLocalStorage("td_comments", initialComments);
  const [myDiaries, setMyDiaries] = useLocalStorage("td_my_diaries", []);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((t) => t.filter((toast) => toast.id !== id));
  }, []);

  const toggleLike = useCallback(
    (diaryId) => {
      setLikedIds((prev) =>
        prev.includes(diaryId) ? prev.filter((id) => id !== diaryId) : [...prev, diaryId]
      );
    },
    [setLikedIds]
  );

  const toggleSave = useCallback(
    (diaryId) => {
      setSavedIds((prev) => {
        const isSaved = prev.includes(diaryId);
        showToast(isSaved ? "Removed from Saved" : "Saved to your collection", "info");
        return isSaved ? prev.filter((id) => id !== diaryId) : [...prev, diaryId];
      });
    },
    [setSavedIds, showToast]
  );

  const toggleFollow = useCallback(
    (userId) => {
      setFollowingIds((prev) =>
        prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
      );
    },
    [setFollowingIds]
  );

  const addComment = useCallback(
    (diaryId, text) => {
      const newComment = {
        id: `local-${Date.now()}`,
        userId: "me",
        text,
        time: "Just now",
        likes: 0,
      };
      setComments((prev) => ({
        ...prev,
        [diaryId]: [...(prev[diaryId] || []), newComment],
      }));
      return newComment;
    },
    [setComments]
  );

  const login = useCallback(() => {
    setIsAuthed(true);
  }, [setIsAuthed]);

  const logout = useCallback(() => {
    setIsAuthed(false);
  }, [setIsAuthed]);

  const saveDiaryDraft = useCallback(
    (draft) => {
      setMyDiaries((prev) => {
        const existingIndex = prev.findIndex((d) => d.id === draft.id);
        const record = { ...draft, status: draft.status || "draft", updatedAt: new Date().toISOString() };
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = record;
          return next;
        }
        return [...prev, record];
      });
    },
    [setMyDiaries]
  );

  const deleteMyDiary = useCallback(
    (id) => {
      setMyDiaries((prev) => prev.filter((d) => d.id !== id));
      showToast("Diary deleted", "info");
    },
    [setMyDiaries, showToast]
  );

  const allDiaries = useMemo(() => {
    const published = myDiaries.filter((d) => d.status === "published");
    return [...published, ...seedDiaries];
  }, [myDiaries]);

  const value = useMemo(
    () => ({
      isAuthed,
      login,
      logout,
      currentUser,
      likedIds,
      savedIds,
      followingIds,
      toggleLike,
      toggleSave,
      toggleFollow,
      comments,
      addComment,
      myDiaries,
      saveDiaryDraft,
      deleteMyDiary,
      allDiaries,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      isAuthed,
      login,
      logout,
      likedIds,
      savedIds,
      followingIds,
      toggleLike,
      toggleSave,
      toggleFollow,
      comments,
      addComment,
      myDiaries,
      saveDiaryDraft,
      deleteMyDiary,
      allDiaries,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
