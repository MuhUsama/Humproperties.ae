"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Save,
  Loader2,
  ExternalLink,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  X,
  RotateCcw,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  ABOUT_CONTENT_KEY,
  DEFAULT_ABOUT_CONTENT,
  parseAboutContent,
  type AboutContent,
  type AboutValueItem,
} from "@/lib/aboutContent";

type SectionKey = keyof AboutContent;

const inputCls =
  "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition-colors text-sm";

function Field({
  label,
  value,
  onChange,
  multiline,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{label}</label>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} min-h-[110px]`} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      )}
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!data.success) throw new Error("Upload failed");
      onChange(data.url);
      toast.success("Image uploaded. Remember to save.");
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{label}</label>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="w-full sm:w-56 h-36 rounded-xl border border-gray-200 bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs text-gray-400 px-4 text-center">No image. This picture will not show on the site.</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 rounded-xl bg-brand-black text-white text-sm font-semibold flex items-center gap-2 hover:bg-brand-gold hover:text-brand-black transition-colors disabled:opacity-60"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {value ? "Change image" : "Upload image"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 flex items-center gap-2 hover:border-red-300 hover:text-red-600 transition-colors"
            >
              <X className="w-4 h-4" /> Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  show,
  onToggle,
  children,
}: {
  title: string;
  description: string;
  show?: boolean;
  onToggle?: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-brand-black">{title}</h2>
          <p className="text-gray-500 text-sm mt-1">{description}</p>
        </div>
        {onToggle && (
          <button
            type="button"
            onClick={() => onToggle(!show)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors ${
              show ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-gray-100 border-gray-200 text-gray-500"
            }`}
          >
            {show ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {show ? "Shown on site" : "Hidden on site"}
          </button>
        )}
      </div>
      <div className={`p-6 space-y-5 ${onToggle && !show ? "opacity-50" : ""}`}>{children}</div>
    </div>
  );
}

function MoveButtons({
  index,
  count,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onRemove: (i: number) => void;
}) {
  const btn = "p-2 rounded-lg border border-gray-200 text-gray-500 hover:text-brand-black hover:border-gray-300 disabled:opacity-30";
  return (
    <div className="flex gap-1">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label="Move up">
        <ArrowUp className="w-4 h-4" />
      </button>
      <button type="button" className={btn} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label="Move down">
        <ArrowDown className="w-4 h-4" />
      </button>
      <button
        type="button"
        className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-300"
        onClick={() => onRemove(index)}
        aria-label="Remove"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

const move = <T,>(arr: T[], from: number, to: number) => {
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

export default function AdminAboutPage() {
  const [content, setContent] = useState<AboutContent>(DEFAULT_ABOUT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch(`/api/settings?key=${ABOUT_CONTENT_KEY}`)
      .then((r) => r.json())
      .then((data) => setContent(parseAboutContent(data?.value)))
      .catch(() => toast.error("Could not load the About Us content"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Update one field of one section.
  const set = <S extends SectionKey, K extends keyof AboutContent[S]>(section: S, key: K, value: AboutContent[S][K]) => {
    setContent((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value } }));
    setDirty(true);
  };

  const setItem = (i: number, key: keyof AboutValueItem, value: string) => {
    const items = content.values.items.map((it, idx) => (idx === i ? { ...it, [key]: value } : it));
    set("values", "items", items);
  };

  const setParagraph = (i: number, value: string) => {
    set("founder", "paragraphs", content.founder.paragraphs.map((p, idx) => (idx === i ? value : p)));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: ABOUT_CONTENT_KEY, value: JSON.stringify(content) }),
      });
      if (!res.ok) throw new Error();
      setDirty(false);
      toast.success("About Us page saved");
    } catch {
      toast.error("Saving failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!window.confirm("Put back the original About Us text and pictures? Nothing changes on the site until you press Save.")) return;
    setContent(DEFAULT_ABOUT_CONTENT);
    setDirty(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const { seo, hero, heritage, founder, values } = content;

  return (
    <div className="max-w-5xl mx-auto w-full pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">About Us Page</h1>
          <p className="text-gray-500 mt-1">
            Edit every part of the About Us page. Any box you leave empty is not shown on the site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/about"
            target="_blank"
            className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 flex items-center gap-2 hover:border-brand-gold"
          >
            <ExternalLink className="w-4 h-4" /> View page
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 flex items-center gap-2 hover:border-brand-gold"
          >
            <RotateCcw className="w-4 h-4" /> Original text
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-brand-black hover:bg-brand-gold hover:text-brand-black text-white px-6 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-colors shadow-sm disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <Section title="Search & browser tab" description="The page title in the browser tab and Google, and the short description under it.">
          <Field label="Page title" value={seo.title} onChange={(v) => set("seo", "title", v)} />
          <Field label="Description" value={seo.description} onChange={(v) => set("seo", "description", v)} multiline />
        </Section>

        <Section
          title="1. Top banner"
          description="The full-screen picture at the top with the page title."
          show={hero.show}
          onToggle={(v) => set("hero", "show", v)}
        >
          <ImageField label="Background picture" value={hero.image} onChange={(v) => set("hero", "image", v)} />
          <Field label="Picture description (for Google and screen readers)" value={hero.imageAlt} onChange={(v) => set("hero", "imageAlt", v)} />
          <Field label="Small gold line above the title" value={hero.tagline} onChange={(v) => set("hero", "tagline", v)} />
          <Field label="Title" value={hero.title} onChange={(v) => set("hero", "title", v)} />
          <Field label="Text under the title" value={hero.subtitle} onChange={(v) => set("hero", "subtitle", v)} multiline />
        </Section>

        <Section
          title="2. Company story"
          description="The light section with the story on the left and two cards on the right."
          show={heritage.show}
          onToggle={(v) => set("heritage", "show", v)}
        >
          <Field label="Small badge at the top" value={heritage.badge} onChange={(v) => set("heritage", "badge", v)} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Heading" value={heritage.headingStart} onChange={(v) => set("heritage", "headingStart", v)} />
            <Field label="Heading, gold italic part" value={heritage.headingHighlight} onChange={(v) => set("heritage", "headingHighlight", v)} />
            <Field label="Heading ending" value={heritage.headingEnd} onChange={(v) => set("heritage", "headingEnd", v)} hint="For example a full stop." />
          </div>
          <Field label="Story text" value={heritage.paragraph} onChange={(v) => set("heritage", "paragraph", v)} multiline />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Licence line" value={heritage.licence} onChange={(v) => set("heritage", "licence", v)} />
            <Field label="Location line" value={heritage.location} onChange={(v) => set("heritage", "location", v)} />
          </div>

          <div className="rounded-xl border border-gray-100 p-5 space-y-4 bg-gray-50/40">
            <h3 className="font-bold text-brand-black">Dark card</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Label" value={heritage.card1Label} onChange={(v) => set("heritage", "card1Label", v)} />
              <Field label="Big number" value={heritage.card1Value} onChange={(v) => set("heritage", "card1Value", v)} />
              <Field label="Text under the number" value={heritage.card1Caption} onChange={(v) => set("heritage", "card1Caption", v)} />
              <Field label="Areas line" value={heritage.card1Areas} onChange={(v) => set("heritage", "card1Areas", v)} />
              <Field label="Gold text bottom right" value={heritage.card1Link} onChange={(v) => set("heritage", "card1Link", v)} />
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 p-5 space-y-4 bg-gray-50/40">
            <h3 className="font-bold text-brand-black">White card</h3>
            <Field label="Label" value={heritage.card2Label} onChange={(v) => set("heritage", "card2Label", v)} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="First number" value={heritage.stat1Value} onChange={(v) => set("heritage", "stat1Value", v)} />
              <Field label="First number text" value={heritage.stat1Label} onChange={(v) => set("heritage", "stat1Label", v)} />
              <Field label="Second number" value={heritage.stat2Value} onChange={(v) => set("heritage", "stat2Value", v)} />
              <Field label="Second number text" value={heritage.stat2Label} onChange={(v) => set("heritage", "stat2Label", v)} />
            </div>
            <Field label="Bottom line" value={heritage.card2Footer} onChange={(v) => set("heritage", "card2Footer", v)} />
          </div>
        </Section>

        <Section
          title="3. Founder"
          description="The dark section with the founder's photo, name, quote and text."
          show={founder.show}
          onToggle={(v) => set("founder", "show", v)}
        >
          <ImageField label="Founder photo" value={founder.image} onChange={(v) => set("founder", "image", v)} />
          <Field label="Photo description (for Google and screen readers)" value={founder.imageAlt} onChange={(v) => set("founder", "imageAlt", v)} />
          <Field label="Large faded word in the background" value={founder.watermark} onChange={(v) => set("founder", "watermark", v)} />
          <Field label="Small gold line above the name" value={founder.eyebrow} onChange={(v) => set("founder", "eyebrow", v)} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Name, first line" value={founder.nameLine1} onChange={(v) => set("founder", "nameLine1", v)} />
            <Field label="Name, second line (grey italic)" value={founder.nameLine2} onChange={(v) => set("founder", "nameLine2", v)} />
          </div>
          <Field label="Quote" value={founder.quote} onChange={(v) => set("founder", "quote", v)} multiline />

          <div className="space-y-3">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Paragraphs</label>
            {founder.paragraphs.map((p, i) => (
              <div key={i} className="flex gap-3 items-start">
                <textarea value={p} onChange={(e) => setParagraph(i, e.target.value)} className={`${inputCls} min-h-[110px]`} />
                <MoveButtons
                  index={i}
                  count={founder.paragraphs.length}
                  onMove={(a, b) => set("founder", "paragraphs", move(founder.paragraphs, a, b))}
                  onRemove={(idx) => set("founder", "paragraphs", founder.paragraphs.filter((_, j) => j !== idx))}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => set("founder", "paragraphs", [...founder.paragraphs, ""])}
              className="px-4 py-2 rounded-xl border border-dashed border-gray-300 text-sm font-semibold text-gray-600 flex items-center gap-2 hover:border-brand-gold hover:text-brand-black"
            >
              <Plus className="w-4 h-4" /> Add paragraph
            </button>
          </div>
        </Section>

        <Section
          title="4. Company values"
          description="The section with the value cards (Trust, Expertise and so on)."
          show={values.show}
          onToggle={(v) => set("values", "show", v)}
        >
          <Field label="Small gold line above the heading" value={values.eyebrow} onChange={(v) => set("values", "eyebrow", v)} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Heading" value={values.headingStart} onChange={(v) => set("values", "headingStart", v)} />
            <Field label="Heading, gold italic part" value={values.headingHighlight} onChange={(v) => set("values", "headingHighlight", v)} />
            <Field label="Heading ending" value={values.headingEnd} onChange={(v) => set("values", "headingEnd", v)} hint="For example a full stop." />
          </div>
          <Field label="Small note on the right" value={values.sideNote} onChange={(v) => set("values", "sideNote", v)} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Card bottom, left text" value={values.cardFooterLeft} onChange={(v) => set("values", "cardFooterLeft", v)} hint="Shown on every card." />
            <Field label="Card bottom, right gold text" value={values.cardFooterRight} onChange={(v) => set("values", "cardFooterRight", v)} hint="Shown on every card." />
          </div>

          <div className="space-y-4">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Value cards</label>
            {values.items.map((it, i) => (
              <div key={i} className="rounded-xl border border-gray-100 p-5 space-y-4 bg-gray-50/40">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-brand-black">Card {i + 1}</h3>
                  <MoveButtons
                    index={i}
                    count={values.items.length}
                    onMove={(a, b) => set("values", "items", move(values.items, a, b))}
                    onRemove={(idx) => set("values", "items", values.items.filter((_, j) => j !== idx))}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Number" value={it.num} onChange={(v) => setItem(i, "num", v)} />
                  <Field label="Tag" value={it.tag} onChange={(v) => setItem(i, "tag", v)} />
                  <Field label="Title" value={it.title} onChange={(v) => setItem(i, "title", v)} />
                  <Field label="Subtitle" value={it.subtitle} onChange={(v) => setItem(i, "subtitle", v)} />
                </div>
                <Field label="Text" value={it.desc} onChange={(v) => setItem(i, "desc", v)} multiline />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                set("values", "items", [...values.items, { num: "", tag: "", title: "", subtitle: "", desc: "" }])
              }
              className="px-4 py-2 rounded-xl border border-dashed border-gray-300 text-sm font-semibold text-gray-600 flex items-center gap-2 hover:border-brand-gold hover:text-brand-black"
            >
              <Plus className="w-4 h-4" /> Add value card
            </button>
          </div>
        </Section>
      </div>

      {dirty && (
        <div className="fixed bottom-4 right-4 left-4 md:left-auto z-40 bg-brand-black text-white rounded-2xl shadow-xl px-5 py-3 flex items-center gap-4">
          <span className="text-sm">You have unsaved changes</span>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-brand-gold text-brand-black px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
        </div>
      )}
    </div>
  );
}
