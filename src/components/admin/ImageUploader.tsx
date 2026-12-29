'use client';

import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { X, Upload, Loader2 } from 'lucide-react';

export default function ImageUploader({
  bucket,
  value,
  onChange,
  multiple = true,
  maxFiles = 10,
}: {
  bucket: string;
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  maxFiles?: number;
}) {
  const [uploading, setUploading] = useState(false);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function uploadFiles(files: FileList) {
    if (!multiple && files.length > 1) {
      toast.error('Only one image allowed');
      return;
    }
    if (files.length > maxFiles - value.length) {
      toast.error('Max ' + maxFiles + ' images');
      return;
    }
    setUploading(true);
    const newUrls: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const path = Date.now() + '-' + file.name.replace(/\s+/g, '-');
        const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
        if (error) throw error;
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        newUrls.push(data.publicUrl);
      }
      onChange([...value, ...newUrls]);
      toast.success(newUrls.length + ' image(s) uploaded');
    } catch (e: any) {
      toast.error(e.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {value.map((url, i) => (
            <div
              key={i}
              className="relative group aspect-[4/3] rounded-xl overflow-hidden border border-[#e8e2da] bg-[#faf7f2]"
            >
              <img src={url} alt="" className="w-full h-full object-cover" />
              {i === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-[#1f2430]/75 px-2 py-0.5 text-[10px] font-medium text-white">
                  Cover
                </span>
              )}
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#b42318] text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {value.length < maxFiles && (
        <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#e8e2da] bg-[#faf7f2]/50 p-8 cursor-pointer hover:border-[#9f2b4e] hover:bg-[#f6e6e1]/20 transition-colors">
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#9f2b4e]" />
          ) : (
            <Upload className="h-6 w-6 text-[#9f2b4e]" />
          )}
          <span className="text-[13.5px] font-medium text-[#1f2430]">
            {uploading ? 'Uploading images...' : 'Click to upload venue photos'}
          </span>
          <span className="text-[12px] text-[#606875]">
            JPG, PNG or WebP · Up to {maxFiles - value.length} more
          </span>
          <input
            type="file"
            accept="image/*"
            multiple={multiple}
            disabled={uploading}
            onChange={(e) => e.target.files && uploadFiles(e.target.files)}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
