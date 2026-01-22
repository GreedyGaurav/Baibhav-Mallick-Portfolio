"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Artwork = {
  id: string;
  title: string;
  image_url: string;
  created_at?: string;
};

export default function ArtworkDetailPage() {
  const params = useParams();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchArtwork() {
      try {
        setError(null);
        const response = await fetch("/api/artworks");
        
        if (!response.ok) {
          throw new Error("Failed to fetch artworks");
        }

        const data = await response.json();
        const found = data.find((art: Artwork) => art.id === params.id);
        
        if (!found) {
          setError("Artwork not found");
        } else {
          setArtwork(found);
        }
      } catch (err) {
        console.error("Error fetching artwork:", err);
        setError("Failed to load artwork");
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      fetchArtwork();
    }
  }, [params.id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white">
        <div className="flex items-center justify-center min-h-screen">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 text-sm md:text-base">Loading artwork...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !artwork) {
    return (
      <main className="min-h-screen bg-black text-white">
        <div className="flex items-center justify-center min-h-screen px-4">
          <div className="text-center">
            <p className="text-red-400 text-sm md:text-base mb-4">{error || "Artwork not found"}</p>
            <Link
              href="/"
              className="text-gray-400 hover:text-white underline transition-colors text-sm md:text-base"
            >
              Back to Gallery
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6 text-sm md:text-base"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Gallery
        </Link>

        {/* Artwork Title */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 md:mb-8 text-center">
          {artwork.title}
        </h1>

        {/* Full Size Image */}
        <div className="flex justify-center">
          <div className="relative w-full max-w-6xl">
            <div className="relative bg-neutral-900 rounded-lg overflow-hidden shadow-2xl">
              <img
                src={artwork.image_url}
                alt={artwork.title}
                className="w-full h-auto object-contain max-h-[85vh] mx-auto"
                loading="eager"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600'%3E%3Crect fill='%23171717' width='800' height='600'/%3E%3Ctext fill='%737373' font-family='system-ui' font-size='24' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3EImage not found%3C/text%3E%3C/svg%3E";
                }}
              />
            </div>
          </div>
        </div>

        {/* Optional: Add more details here in the future */}
        {artwork.created_at && (
          <div className="text-center mt-6 text-gray-400 text-sm md:text-base">
            Uploaded {new Date(artwork.created_at).toLocaleDateString()}
          </div>
        )}
      </div>
    </main>
  );
}
