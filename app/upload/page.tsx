import UploadForm from "@/app/components/UploadForm";

export default function UploadPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <h1 className="text-3xl sm:text-4xl font-bold mb-6 sm:mb-8 text-center">Upload Artwork</h1>
        <UploadForm />
      </div>
    </main>
  );
}
