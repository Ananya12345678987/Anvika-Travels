import React from "react";
import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Button from "../components/Button";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-5 py-28 text-center">
      <Compass size={40} className="mx-auto text-amber-500 mb-6" strokeWidth={1.4} />
      <h1 className="font-display text-4xl text-ink mb-3">You've wandered off the map</h1>
      <p className="text-muted mb-8">The page you're looking for doesn't exist, or has moved somewhere new.</p>
      <Button as={Link} to="/" variant="primary">
        Back Home
      </Button>
    </div>
  );
}
