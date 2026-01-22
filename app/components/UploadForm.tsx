"use client";

import { useState } from "react";

export default function UploadForm() {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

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

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function handleUpload() {
    if (!file || !title) {
      setMessage("All fields are required");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("secret", secret);
      formData.append("file", file);
      formData.append("title", title);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setMessage("✅ Artwork uploaded successfully");
        setFile(null);
        setTitle("");
        setPreview(null);
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = "";
        // Trigger a custom event to notify gallery to refresh
        window.dispatchEvent(new CustomEvent("artworkUploaded"));
      } else {
        const data = await res.json();
        setMessage(`❌ Upload failed: ${data.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Upload error:", error);
      setMessage("❌ Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto bg-neutral-900 p-4 sm:p-6 rounded-xl shadow-lg space-y-4 sm:space-y-5">
      {!unlocked ? (
        <>
          <h2 className="text-base sm:text-lg font-semibold text-center">
            Artist Upload Access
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
            {loading ? "Checking..." : "Unlock Upload"}
          </button>
        </>
      ) : (
        <>
          <h2 className="text-base sm:text-lg font-semibold text-center">
            Upload New Artwork
          </h2>

          <div className="space-y-2">
            <label className="block text-sm text-gray-400 mb-1">Select Image</label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleFileChange}
              className="w-full text-xs sm:text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 cursor-pointer"
            />
          </div>

          {preview && (
            <div className="relative w-full aspect-square overflow-hidden rounded-lg border border-neutral-700 bg-neutral-800 shadow-inner">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-contain"
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-sm text-gray-400 mb-1">Artwork Title</label>
            <input
              type="text"
              placeholder="Enter artwork title"
              className="w-full p-3 rounded-lg bg-neutral-800 text-white outline-none focus:ring-2 focus:ring-white/50 transition-all text-sm sm:text-base"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !loading && handleUpload()}
            />
          </div>

          <button
            onClick={handleUpload}
            disabled={loading}
            className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-gray-200 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 text-sm sm:text-base"
          >
            {loading ? "Uploading..." : "Upload Artwork"}
          </button>
        </>
      )}

      {message && (
        <p className={`text-center text-xs sm:text-sm opacity-90 p-2 rounded ${
          message.includes("✅") ? "text-green-400 bg-green-400/10" : 
          message.includes("❌") ? "text-red-400 bg-red-400/10" : 
          "text-gray-400"
        }`}>
          {message}
        </p>
      )}
    </div>
  );
}
