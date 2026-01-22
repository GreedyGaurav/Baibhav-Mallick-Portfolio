"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Artwork = {
  id: string;
  title: string;
  image_url: string;
  created_at?: string;
};

export default function ManageArtworks() {
  const router = useRouter();
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (unlocked) {
      fetchArtworks();
    }
  }, [unlocked]);

  async function handleUnlock() {
    if (!secret) {
      setMessage("Enter upload secret");
      return;
    }

    setLoading(true);
    setMessage("");

    const res = await fetch("/api/upload/verify-secret", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret }),
    });

    if (res.ok) {
      setUnlocked(true);
      setMessage("");
    } else {
      setUnlocked(false);
      setMessage("❌ Wrong secret key");
    }

    setLoading(false);
  }

  async function fetchArtworks() {
    try {
      setFetching(true);
      const response = await fetch("/api/artworks");
      
      if (!response.ok) {
        throw new Error("Failed to fetch artworks");
      }

      const data = await response.json();
      setArtworks(data);
    } catch (err) {
      console.error("Error fetching artworks:", err);
      setMessage("❌ Failed to load artworks");
    } finally {
      setFetching(false);
    }
  }

  async function handleDelete(artworkId: string) {
    if (!confirm("Are you sure you want to delete this artwork? This action cannot be undone.")) {
      return;
    }

    setDeletingId(artworkId);
    setMessage("");

    try {
      const response = await fetch(`/api/artworks/${artworkId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${secret}`,
        },
      });

      if (response.ok) {
        setMessage("✅ Artwork deleted successfully");
        // Refresh the list
        await fetchArtworks();
        
        // Wait a bit to ensure deletion is complete, then dispatch events
        setTimeout(() => {
          // Trigger a custom event to notify other components (with detail for debugging)
          const event = new CustomEvent("artworkDeleted", { 
            detail: { artworkId },
            bubbles: true,
            cancelable: true
          });
          
          // Dispatch to both window and document for maximum compatibility
          window.dispatchEvent(event);
          document.dispatchEvent(event);
          
          // Also try localStorage event as a fallback
          window.localStorage.setItem("artworkDeleted", Date.now().toString());
          window.localStorage.removeItem("artworkDeleted");
          
          console.log("Artwork deleted event dispatched:", artworkId);
        }, 100);
      } else {
        const data = await response.json();
        setMessage(`❌ Delete failed: ${data.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Delete error:", error);
      setMessage("❌ Delete failed. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  if (!unlocked) {
    return (
      <div className="max-w-lg mx-auto bg-neutral-900 p-4 sm:p-6 rounded-xl shadow-lg space-y-4 sm:space-y-5">
        <h2 className="text-base sm:text-lg font-semibold text-center">
          Artist Management Access
        </h2>

        <input
          type="password"
          placeholder="Enter Upload Secret"
          className="w-full p-3 rounded-lg bg-neutral-800 text-white outline-none focus:ring-2 focus:ring-white/50 transition-all text-sm sm:text-base"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
        />

        <button
          onClick={handleUnlock}
          disabled={loading}
          className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-gray-200 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 text-sm sm:text-base"
        >
          {loading ? "Checking..." : "Unlock Management"}
        </button>

        {message && (
          <p className={`text-center text-xs sm:text-sm p-2 rounded ${
            message.includes("❌") ? "text-red-400 bg-red-400/10" : "text-gray-400"
          }`}>
            {message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {message && (
        <div className={`p-4 rounded-lg text-center text-sm sm:text-base ${
          message.includes("✅") 
            ? "text-green-400 bg-green-400/10" 
            : message.includes("❌")
            ? "text-red-400 bg-red-400/10"
            : "text-gray-400 bg-neutral-900"
        }`}>
          {message}
        </div>
      )}

      {fetching ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 text-sm md:text-base">Loading artworks...</p>
          </div>
        </div>
      ) : artworks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center px-4 bg-neutral-900 rounded-lg">
          <p className="text-gray-400 text-base md:text-lg mb-2">No artworks found</p>
          <Link
            href="/upload"
            className="text-white hover:text-gray-300 underline transition-colors text-sm md:text-base"
          >
            Upload your first artwork
          </Link>
        </div>
      ) : (
        <>
          <div className="text-right mb-4">
            <p className="text-sm text-gray-400">
              {artworks.length} {artworks.length === 1 ? "artwork" : "artworks"}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {artworks.map((art) => (
              <div
                key={art.id}
                className="bg-neutral-900 rounded-lg overflow-hidden border border-neutral-800 hover:border-neutral-700 transition-all duration-300"
              >
                <Link href={`/artwork/${art.id}`} className="block">
                  <div className="relative aspect-square overflow-hidden bg-neutral-950">
                    <img
                      src={art.image_url}
                      alt={art.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                </Link>
                <div className="p-4 space-y-3">
                  <h3 className="text-sm md:text-base font-medium text-gray-300 line-clamp-2">
                    {art.title}
                  </h3>
                  {art.created_at && (
                    <p className="text-xs text-gray-500">
                      {new Date(art.created_at).toLocaleDateString()}
                    </p>
                  )}
                  <button
                    onClick={() => handleDelete(art.id)}
                    disabled={deletingId === art.id}
                    className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                  >
                    {deletingId === art.id ? "Deleting..." : "Delete Artwork"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
