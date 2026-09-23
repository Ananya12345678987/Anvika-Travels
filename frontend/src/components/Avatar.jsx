import React from "react";
import { Link } from "react-router-dom";

const sizes = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-11 h-11",
  lg: "w-16 h-16",
  xl: "w-28 h-28",
};

export default function Avatar({ user, size = "sm", link = true, className = "" }) {
  if (!user) return null;
  const img = (
    <img
      src={user.avatar}
      alt={user.name}
      className={`${sizes[size]} rounded-full object-cover ring-2 ring-white shadow-sm ${className}`}
    />
  );
  if (!link) return img;
  return (
    <Link to={`/profile/${user.username}`} className="shrink-0" aria-label={user.name}>
      {img}
    </Link>
  );
}
