import GalleryGrid from "@/app/components/GalleryGrid";

export default function GalleryPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-4xl font-bold mb-10 text-center">Gallery</h1>
        <GalleryGrid />
      </div>
    </main>
  );
}
