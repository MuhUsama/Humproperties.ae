"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, HardDrive, Images, Loader2, X } from "lucide-react";

type Group = { id: string; title: string; images: string[] };

// Smaller Cloudinary thumbnail for the grid (the full photo is what gets saved).
function thumb(url: string) {
  return url.includes("res.cloudinary.com") && url.includes("/upload/")
    ? url.replace("/upload/", "/upload/c_fill,w_300,h_225,q_auto,f_auto/")
    : url;
}

// Shown when the admin clicks an upload area: choose "From computer" (normal upload)
// or "From gallery" (photos already uploaded for other listings, reused without uploading again).
// Mounted only while open, so every opening starts fresh.
export default function ImageSourcePicker({
  max,
  onClose,
  onComputer,
  onGallery,
}: {
  max: number;
  onClose: () => void;
  onComputer: () => void;
  onGallery: (urls: string[]) => void;
}) {
  const [step, setStep] = useState<"choose" | "gallery">("choose");
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string[]>([]);

  useEffect(() => {
    if (step !== "gallery" || groups) return;
    fetch("/api/listings/images")
      .then((res) => res.json())
      .then((data) => (data.success ? setGroups(data.data) : setError(data.error || "Could not load the gallery")))
      .catch(() => setError("Could not load the gallery"));
  }, [step, groups]);

  const toggle = (url: string) => {
    if (picked.includes(url)) setPicked(picked.filter((u) => u !== url));
    else if (max === 1) setPicked([url]);
    else if (picked.length < max) setPicked([...picked, url]);
  };

  const query = search.trim().toLowerCase();
  const shown = (groups || []).filter((g) => !query || g.title.toLowerCase().includes(query));

  // Rendered on <body> so it sits above the admin sidebar
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className={`relative w-full bg-white rounded-2xl shadow-2xl flex flex-col ${step === "gallery" ? "max-w-4xl max-h-[85vh]" : "max-w-md"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-brand-black">
            {step === "choose" ? "Add image" : max === 1 ? "Choose a photo" : `Choose photos (up to ${max})`}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-brand-black">
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === "choose" ? (
          <div className="grid grid-cols-2 gap-4 p-6">
            <button
              type="button"
              onClick={onComputer}
              className="flex flex-col items-center gap-3 p-6 rounded-xl border border-gray-200 bg-gray-50 hover:border-brand-gold hover:bg-brand-gold/5 transition-colors"
            >
              <HardDrive className="w-8 h-8 text-brand-gold" />
              <span className="font-semibold text-brand-black">From computer</span>
            </button>
            <button
              type="button"
              onClick={() => setStep("gallery")}
              className="flex flex-col items-center gap-3 p-6 rounded-xl border border-gray-200 bg-gray-50 hover:border-brand-gold hover:bg-brand-gold/5 transition-colors"
            >
              <Images className="w-8 h-8 text-brand-gold" />
              <span className="font-semibold text-brand-black">From gallery</span>
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 pt-4">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by listing title"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-gold outline-none text-sm"
              />
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
              {error ? (
                <p className="text-sm text-red-500">{error}</p>
              ) : !groups ? (
                <div className="flex justify-center py-12 text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : shown.length === 0 ? (
                <p className="text-sm text-gray-400 py-8 text-center">No photos found.</p>
              ) : (
                shown.map((group) => (
                  <div key={group.id}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">{group.title}</p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                      {group.images.map((url) => {
                        const n = picked.indexOf(url);
                        return (
                          <button
                            key={url}
                            type="button"
                            onClick={() => toggle(url)}
                            className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${n >= 0 ? "border-brand-gold" : "border-transparent hover:border-gray-300"}`}
                          >
                            <img src={thumb(url)} alt="" loading="lazy" className="w-full h-full object-cover" />
                            {n >= 0 && (
                              <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-brand-gold text-white text-xs font-bold flex items-center justify-center shadow">
                                {max === 1 ? <Check className="w-4 h-4" /> : n + 1}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100">
              <button type="button" onClick={() => setStep("choose")} className="text-sm font-semibold text-gray-500 hover:text-brand-black">
                Back
              </button>
              <button
                type="button"
                disabled={picked.length === 0}
                onClick={() => onGallery(picked)}
                className="px-5 py-2.5 rounded-xl bg-brand-gold text-white text-sm font-bold disabled:opacity-40"
              >
                {picked.length > 1 ? `Use ${picked.length} photos` : "Use photo"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
