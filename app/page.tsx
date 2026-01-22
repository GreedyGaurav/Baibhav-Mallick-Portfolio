"use client";

import GalleryGrid from "@/app/components/GalleryGrid";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  // Refresh gallery when page becomes visible or when artwork events occur
  useEffect(() => {
    const handleRefresh = () => {
      router.refresh();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    };

    window.addEventListener("artworkDeleted", handleRefresh);
    window.addEventListener("artworkUploaded", handleRefresh);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("artworkDeleted", handleRefresh);
      window.removeEventListener("artworkUploaded", handleRefresh);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [router]);
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        {/* Hero Section with Artist Name */}
        <div className="text-center mb-12 md:mb-16">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-3 md:mb-4">
            Baibhav Mallick
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-400 max-w-2xl mx-auto px-4">
            Professional 2D Animator and Artist
          </p>
        </div>

        {/* About Section */}
        <section className="mb-12 md:mb-20">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 md:mb-6 text-center">About</h2>
          <div className="max-w-3xl mx-auto px-4">
            <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed mb-3 md:mb-4">
              Skilled in animation art especially <strong className="text-white">Pre-production</strong> and <strong className="text-white">Animation production</strong>. 
              I also have deep passion for <strong className="text-white">Figure Studies</strong>, <strong className="text-white">Comic Inking</strong>, 
              <strong className="text-white">World-Building</strong> and <strong className="text-white">storytelling</strong>.
            </p>
            <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed">
              I like to draw a lot and so I draw gestures and human figures daily and occasionally do comic inking as hobby.
            </p>
          </div>
        </section>

        {/* Skills/Sub Titles Section */}
        <section className="mb-12 md:mb-20">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 md:mb-8 text-center">Specializations</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto px-4">
            <div className="bg-neutral-900 p-4 md:p-6 rounded-lg border border-neutral-800 hover:border-neutral-700 transition-all duration-300 hover:shadow-lg">
              <h3 className="text-base md:text-xl font-semibold text-center">World-Building</h3>
            </div>
            <div className="bg-neutral-900 p-4 md:p-6 rounded-lg border border-neutral-800 hover:border-neutral-700 transition-all duration-300 hover:shadow-lg">
              <h3 className="text-base md:text-xl font-semibold text-center">Comic Inking</h3>
            </div>
            <div className="bg-neutral-900 p-4 md:p-6 rounded-lg border border-neutral-800 hover:border-neutral-700 transition-all duration-300 hover:shadow-lg">
              <h3 className="text-base md:text-xl font-semibold text-center">Character Design and Turnaround</h3>
            </div>
            <div className="bg-neutral-900 p-4 md:p-6 rounded-lg border border-neutral-800 hover:border-neutral-700 transition-all duration-300 hover:shadow-lg">
              <h3 className="text-base md:text-xl font-semibold text-center">Prop Design</h3>
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        <section className="mb-12 md:mb-20">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 md:mb-10 text-center">Gallery</h2>
          <div className="px-4">
            <GalleryGrid />
          </div>
        </section>

        {/* Social Media Links */}
        <section className="mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 md:mb-6 text-center">Connect</h2>
          <div className="flex justify-center gap-4 md:gap-6 flex-wrap px-4">
            <a
              href="https://www.instagram.com/baibhav_draws?igsh=MW1pZDk1Njc2eXYwaQ=="
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-all duration-300 text-sm md:text-lg px-4 py-2 rounded-lg hover:bg-neutral-900 hover:scale-105"
            >
              Instagram
            </a>
            <a
              href="https://baibhavmallick.artstation.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-all duration-300 text-sm md:text-lg px-4 py-2 rounded-lg hover:bg-neutral-900 hover:scale-105"
            >
              Artstation
            </a>
            <a
              href="https://www.linkedin.com/in/baibhav-mallick-951a07231?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-all duration-300 text-sm md:text-lg px-4 py-2 rounded-lg hover:bg-neutral-900 hover:scale-105"
            >
              LinkedIn
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
