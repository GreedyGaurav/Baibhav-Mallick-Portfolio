"use client";

import GalleryGrid from "@/app/components/GalleryGrid";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const handleRefresh = () => router.refresh();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") router.refresh();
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
    <main className="min-h-screen bg-[#0a0a0a] text-zinc-100 selection:bg-white selection:text-black">
      {/* Background Decorative Element */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-zinc-800/20 blur-[120px]" />
        <div className="absolute top-[40%] -right-[10%] w-[30%] h-[30%] rounded-full bg-zinc-700/10 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-12 md:py-24">
        
        {/* Hero Section */}
        <header className="text-center mb-20 md:mb-32">
          <span className="inline-block text-xs font-medium tracking-[0.3em] uppercase text-zinc-500 mb-4 animate-fade-in">
            Portfolio
          </span>
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500">
            Baibhav Mallick
          </h1>
          <p className="text-lg md:text-2xl font-light text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Professional 2D Animator & Artist specialized in <span className="text-zinc-200">visual storytelling</span>.
          </p>
        </header>

        {/* About Section */}
        <section className="grid lg:grid-cols-12 gap-12 mb-24 md:mb-40 items-start">
          <div className="lg:col-span-4">
            <h2 className="text-3xl font-bold tracking-tight border-l-2 border-zinc-700 pl-6">About</h2>
          </div>
          <div className="lg:col-span-8 space-y-6">
            <p className="text-zinc-400 text-lg md:text-xl leading-relaxed">
              Skilled in animation art, specifically <strong className="text-zinc-100 font-medium">Pre-production</strong> and <strong className="text-zinc-100 font-medium">Animation production</strong>. 
              With a deep passion for figure studies, comic inking, and world-building.
            </p>
            <p className="text-zinc-400 text-lg leading-relaxed italic">
              "I draw gestures and human figures daily—it's not just work, it's a fundamental habit."
            </p>
          </div>
        </section>

        {/* Specializations - Glassmorphism Grid */}
        <section className="mb-24 md:mb-40">
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-500 mb-12 text-center">Specializations</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              "World-Building",
              "Comic Inking",
              "Character Design",
              "Prop Design"
            ].map((skill) => (
              <div key={skill} className="group relative bg-zinc-900/40 backdrop-blur-md border border-white/5 p-8 rounded-2xl transition-all duration-500 hover:bg-zinc-800/60 hover:-translate-y-2">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <h3 className="relative text-lg font-semibold text-zinc-300 group-hover:text-white transition-colors">
                  {skill}
                </h3>
              </div>
            ))}
          </div>
        </section>

        {/* Gallery Section */}
        <section className="mb-24 md:mb-40">
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-4xl font-bold tracking-tight">Works</h2>
            <div className="h-[1px] flex-grow mx-8 bg-zinc-800 mb-3 hidden sm:block" />
          </div>
          <GalleryGrid />
        </section>

        {/* Connect / Footer */}
        <footer className="border-t border-zinc-900 pt-20 pb-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex gap-1">
              {[
                { name: 'Instagram', url: 'https://www.instagram.com/baibhav_draws?igsh=MW1pZDk1Njc2eXYwaQ==' },
                { name: 'Artstation', url: 'https://baibhavmallick.artstation.com/' },
                { name: 'LinkedIn', url: 'https://www.linkedin.com/in/baibhav-mallick-951a07231/?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app' }
              ].map((platform) => (
                <a
                  key={platform.name}
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-full transition-all"
                >
                  {platform.name}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}