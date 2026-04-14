import React, { useRef, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
  accept?: string;
  className?: string;
}

export function ImageUpload({ value, onChange, label = "Upload Image", accept = "image/*", className = "" }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await adminApi.upload.single(file);
      onChange(result.url);
    } catch (err: any) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {value ? (
        <div className="relative group">
          <img src={value} alt="Uploaded" className="w-full max-h-48 object-cover rounded-lg border border-border" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-white text-[#101828] px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="bg-[#E7000B] text-white px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-red-700 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-[#E7000B] transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          {uploading ? (
            <>
              <div className="animate-spin w-8 h-8 border-2 border-[#E7000B] border-t-transparent rounded-full" />
              <span className="text-sm">Uploading...</span>
            </>
          ) : (
            <>
              <Upload size={24} />
              <span className="text-sm font-semibold">{label}</span>
              <span className="text-xs text-muted-foreground">JPG, PNG, GIF, WebP up to 50MB</span>
            </>
          )}
        </button>
      )}
      {error && <p className="text-red-500 text-xs">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        data-testid="file-input"
      />
      {value && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={e => onChange(e.target.value)}
            className="flex-1 text-xs border border-border rounded px-2 py-1 text-muted-foreground bg-muted"
            placeholder="Or enter URL manually"
          />
        </div>
      )}
    </div>
  );
}
