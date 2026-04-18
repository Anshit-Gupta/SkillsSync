"use client";

import { useState } from "react";
import { UploadButton } from "@/lib/uploadthing";

type UploadServerData = {
  uploadedBy: string;
  resumeId: string;
  fileUrl: string;
  extractionStatus: "success" | "failed";
};

export default function ResumeUploader() {
  const [result, setResult] = useState<UploadServerData | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("Idle");

  return (
    <div className="space-y-4">
      <UploadButton
        endpoint="resumeUploader"
        onBeforeUploadBegin={(files) => {
          setResult(null);
          setErrorMessage("");
          setStatusMessage("File selected. Starting upload...");
          return files;
        }}
        onUploadBegin={() => {
          setResult(null);
          setErrorMessage("");
          setStatusMessage("Uploading file...");
        }}
        onClientUploadComplete={(res) => {
          const first = res?.[0]?.serverData as UploadServerData | undefined;
          if (!first) {
            setErrorMessage("Upload finished, but no server data returned.");
            setStatusMessage("Upload finished, but server returned no data.");
            return;
          }
          setResult(first);
          setErrorMessage("");
          setStatusMessage(
            first.extractionStatus === "success"
              ? "Upload and extraction completed."
              : "Upload completed, but text extraction failed."
          );
        }}
        onUploadError={(error: Error) => {
          setErrorMessage(error.message);
          setResult(null);
          setStatusMessage("Upload failed.");
        }}
      />

      <p className="text-sm text-slate-700">Status: {statusMessage}</p>

      {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}

      {result ? (
        <div className="rounded border p-3 text-sm">
          <p>Resume ID: {result.resumeId}</p>
          <p>Extraction: {result.extractionStatus}</p>
          <a href={result.fileUrl} target="_blank" rel="noreferrer" className="underline">
            Open uploaded file
          </a>
        </div>
      ) : null}
    </div>
  );
}