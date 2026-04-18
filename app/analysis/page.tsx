import ResumeUploader from "@/components/ResumeUploader";

export default function AnalysisPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Upload Resume (PDF)</h1>
      <ResumeUploader />
    </main>
  );
}