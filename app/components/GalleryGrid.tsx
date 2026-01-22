"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";

type Artwork = {
  id: string;
  title: string;
  image_url: string;
  created_at?: string;
};

export default function GalleryGrid() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const isMountedRef = useRef(true);

  const fetchArtworks = async () => {
    if (!isMountedRef.current) return;
    
    try {
      setError(null);
      // Add timestamp to prevent caching
      const timestamp = Date.now();
      const response = await fetch(`/api/artworks?t=${timestamp}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Pragma": "no-cache",
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch artworks");
      }

      const data = await response.json();
      if (isMountedRef.current) {
        setArtworks(data);
        setLoading(false);
      }
    } catch (err) {
      console.error("Error fetching artworks:", err);
      if (isMountedRef.current) {
        setError("Failed to load artworks. Please try again later.");
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    fetchArtworks();

    // Refetch when page becomes visible (user navigates back from manage page)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && isMountedRef.current) {
        fetchArtworks();
      }
    };

    // Refetch when window regains focus
    const handleFocus = () => {
      if (isMountedRef.current) {
        fetchArtworks();
      }
    };

    // Listen for custom events from upload/delete actions
    const handleArtworkChange = () => {
      console.log("Artwork change detected, refreshing gallery...");
      if (isMountedRef.current) {
        // Force a refresh by updating the key and fetching
        setRefreshKey(prev => prev + 1);
        // Also directly fetch to ensure it happens
        setTimeout(() => fetchArtworks(), 50);
      }
    };

    // Listen for localStorage changes as fallback
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "artworkDeleted" || e.key === "artworkUploaded") {
        handleArtworkChange();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("artworkDeleted", handleArtworkChange);
    window.addEventListener("artworkUploaded", handleArtworkChange);
    document.addEventListener("artworkDeleted", handleArtworkChange);
    document.addEventListener("artworkUploaded", handleArtworkChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      isMountedRef.current = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("artworkDeleted", handleArtworkChange);
      window.removeEventListener("artworkUploaded", handleArtworkChange);
      document.removeEventListener("artworkDeleted", handleArtworkChange);
      document.removeEventListener("artworkUploaded", handleArtworkChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Refetch when refreshKey changes
  useEffect(() => {
    if (refreshKey > 0) {
      fetchArtworks();
    }
  }, [refreshKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 md:py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 text-sm md:text-base">Loading artworks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12 md:py-20 px-4">
        <div className="text-center">
          <p className="text-red-400 text-sm md:text-base">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-sm text-gray-400 hover:text-white underline transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (artworks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 md:py-20 text-center px-4">
        <p className="text-gray-400 text-base md:text-lg mb-2">No artworks yet</p>
        <p className="text-gray-500 text-xs md:text-sm">Upload your first piece to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
      {artworks.map((art) => (
        <Link
          key={art.id}
          href={`/artwork/${art.id}`}
          className="group space-y-2 md:space-y-3 transition-all duration-300 hover:scale-[1.02] block"
        >
          <div className="relative overflow-hidden rounded-lg bg-neutral-900 aspect-square shadow-lg">
            <img
              src={art.image_url}
              alt={art.title}
              className="w-full h-full object-cover transition-all duration-300 group-hover:opacity-95 group-hover:scale-105"
              loading="lazy"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect fill='%23171717' width='400' height='400'/%3E%3Ctext fill='%737373' font-family='system-ui' font-size='16' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3EImage not found%3C/text%3E%3C/svg%3E";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          <p className="text-center text-xs md:text-sm font-medium text-gray-300 group-hover:text-white transition-colors duration-300 line-clamp-2 px-1">
            {art.title}
          </p>
        </Link>
      ))}
    </div>
  );
}
