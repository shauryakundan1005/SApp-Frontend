import UploadForm from "../components/upload/UploadForm";

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
          Upload Video
        </h1>
        <p className="mt-1 text-sm text-[#A6A0B5]">
          Share your story with the SApp community
        </p>
      </div>

      <div className="rounded-3xl border border-[#A78BFA]/15 bg-[#171521] p-6 sm:p-8">
        <UploadForm />
      </div>
    </div>
  );
}
