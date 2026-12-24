"use client";

import { useRef, useState } from "react";
import { FiUpload } from "react-icons/fi";
import { toast } from "react-toastify";
import { imgbbConfigured, uploadToImgbb } from "@/lib/upload";

export default function ImageField({
  label, id, value, onChange, placeholder = "https://… (paste an image URL)",
}: {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToImgbb(file);
      onChange(url);
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <label className="label" htmlFor={id}>
        <span className="label-text font-semibold">{label}</span>
      </label>
      <div className="flex gap-2">
        <input
          id={id} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="input input-bordered w-full"
        />
        {imgbbConfigured && (
          <>
            <input
              ref={fileRef} type="file" accept="image/*" className="hidden"
              aria-label={`Upload ${label}`}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <button
              type="button" disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="btn btn-outline shrink-0 bg-white/60"
              title="Upload via imgbb"
            >
              {uploading ? <span className="loading loading-spinner loading-sm" /> : <FiUpload />}
              <span className="hidden sm:inline">Upload</span>
            </button>
          </>
        )}
      </div>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-2 h-24 w-36 rounded-lg border border-base-300 object-cover" />
      )}
    </div>
  );
}
