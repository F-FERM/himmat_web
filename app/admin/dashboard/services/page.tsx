"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  ImageIcon,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import api from "@/lib/axios";
import { fileUpload } from "@/app/api/admin/upload/upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "";

// ================= TYPES =================

type Hero = {
  title: string;
  image: string;
  imageAlt: string;
  breadcrumbHome: string;
  breadcrumbHomeLink: string;
  breadcrumbCurrent: string;
};

type ContentImage = { url: string; alt: string };

type Content = {
  title: string;
  description: string;
  images: ContentImage[];
};

type ExpertiseItem = {
  _id?: string;
  title: string;
  description: string;
  icon: string;
  order: number;
};

type Expertise = {
  tagline: string;
  title: string;
  items: ExpertiseItem[];
};

type WhyChooseUsStat = {
  _id?: string;
  label: string;
  percentage: number;
  order: number;
};

type WhyChooseUs = {
  tagline: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  stats: WhyChooseUsStat[];
};

type ServiceDetail = {
  _id?: string;
  slug: string;
  hero: Hero;
  content: Content;
  expertise?: Expertise;
  whyChooseUs?: WhyChooseUs;
  isActive?: boolean;
};

type Payload = {
  hero: Hero;
  content: Content;
  expertise: Expertise;
  whyChooseUs: WhyChooseUs;
};

const EMPTY_EXPERTISE: Expertise = {
  tagline: "Our Expertise",
  title: "",
  items: [],
};

const EMPTY_WHY: WhyChooseUs = {
  tagline: "Why Choose Us",
  title: "",
  description: "",
  image: "",
  imageAlt: "",
  stats: [],
};

const EMPTY_FORM: Payload = {
  hero: {
    title: "",
    image: "",
    imageAlt: "",
    breadcrumbHome: "Home",
    breadcrumbHomeLink: "/",
    breadcrumbCurrent: "Services",
  },
  content: {
    title: "",
    description: "",
    images: [],
  },
  expertise: EMPTY_EXPERTISE,
  whyChooseUs: EMPTY_WHY,
};

// ================= HELPERS =================

function resolveImage(path: string): string {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("data:")) return path;
  return `${IMAGE_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (
    err &&
    typeof err === "object" &&
    "response" in err &&
    err.response &&
    typeof err.response === "object" &&
    "data" in err.response &&
    err.response.data &&
    typeof err.response.data === "object" &&
    "message" in err.response.data
  ) {
    const msg = (err.response.data as { message: unknown }).message;
    if (Array.isArray(msg)) return msg.join(" · ");
    return String(msg);
  }
  return fallback;
}

function extractUploadedUrl(result: unknown): string {
  if (!result) return "";
  if (typeof result === "string") return result;
  if (typeof result !== "object") return "";

  const r = result as Record<string, unknown>;
  const keys = ["url", "path", "filePath", "location", "fileUrl", "imageUrl"];

  for (const key of keys) {
    const value = r[key];
    if (typeof value === "string" && value) return value;
  }

  if (r.data) return extractUploadedUrl(r.data);
  return "";
}

function reindexItems(items: ExpertiseItem[]): ExpertiseItem[] {
  return items.map((item, idx) => ({ ...item, order: idx }));
}
function reindexStats(stats: WhyChooseUsStat[]): WhyChooseUsStat[] {
  return stats.map((stat, idx) => ({ ...stat, order: idx }));
}

function mapToForm(doc: Partial<ServiceDetail> | null | undefined): Payload {
  return {
    hero: { ...EMPTY_FORM.hero, ...(doc?.hero || {}) },
    content: {
      title: doc?.content?.title || "",
      description: doc?.content?.description || "",
      images: [...(doc?.content?.images || [])],
    },
    expertise: {
      ...EMPTY_EXPERTISE,
      ...(doc?.expertise || {}),
      items: (doc?.expertise?.items || []).map((i, idx) => ({
        ...i,
        order: typeof i.order === "number" ? i.order : idx,
      })),
    },
    whyChooseUs: {
      ...EMPTY_WHY,
      ...(doc?.whyChooseUs || {}),
      stats: (doc?.whyChooseUs?.stats || []).map((s, idx) => ({
        ...s,
        order: typeof s.order === "number" ? s.order : idx,
      })),
    },
  };
}

// ================= FORM FIELD =================

function FormField({
  label,
  value,
  onChange,
  placeholder,
  className = "",
  textarea = false,
  rows = 2,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  textarea?: boolean;
  rows?: number;
  type?: "text" | "number" | "url";
}) {
  return (
    <div className={className}>
      <Label className="mb-[8px] block text-[13px] font-medium text-[#2A2A2A]">
        {label}
      </Label>
      {textarea ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="rounded-[12px] border-[#E4E4E4] bg-white text-[14px] focus-visible:ring-[#67003E]/30"
        />
      ) : (
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-[44px] rounded-[12px] border-[#E4E4E4] bg-white text-[13px] focus-visible:ring-[#67003E]/30"
        />
      )}
    </div>
  );
}

// ================= SINGLE IMAGE UPLOAD =================

function SingleImageUpload({
  label,
  value,
  altValue,
  onImageChange,
  onAltChange,
  placeholderAlt,
  previewHeight = "h-[160px]",
  showAltField = true,
}: {
  label: string;
  value: string;
  altValue?: string;
  onImageChange: (url: string) => void;
  onAltChange?: (alt: string) => void;
  placeholderAlt?: string;
  previewHeight?: string;
  showAltField?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const result = await fileUpload(file);
      const url = extractUploadedUrl(result);
      if (!url) {
        toast.error("Upload finished but no image URL was returned");
        return;
      }
      onImageChange(url);
      toast.success(`${label} uploaded`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleClear = () => {
    onImageChange("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="rounded-[12px] border border-[#D4B8A8] bg-[#F8F0F5] p-[12px]">
      <div className="mb-[6px] flex items-center justify-between">
        <Label className="block text-[12px] font-medium text-[#2A2A2A]">
          {label}
        </Label>
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-[3px] rounded-[6px] px-[6px] py-[2px] text-[11px] font-medium text-[#B91C1C] hover:bg-[#FEE2E2]"
          >
            <X className="h-[11px] w-[11px]" /> Remove
          </button>
        )}
      </div>
      {value ? (
        <div
          className={`relative mb-[10px] ${previewHeight} w-full overflow-hidden rounded-[8px] bg-[#E8D5E0]`}
        >
          <Image
            src={resolveImage(value)}
            alt={altValue || label}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      ) : (
        <div
          className={`mb-[10px] flex ${previewHeight} w-full items-center justify-center rounded-[8px] border border-dashed border-[#D4B8A8] bg-white/60`}
        >
          <ImageIcon className="h-[22px] w-[22px] text-[#67003E]/40" />
        </div>
      )}
      {showAltField && onAltChange && (
        <div className="mb-2">
          <Label className="mb-[6px] block text-[12px] font-medium text-[#2A2A2A]">
            Alt Text
          </Label>
          <Input
            value={altValue || ""}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder={placeholderAlt}
            className="h-[40px] rounded-[10px] border-[#E4E4E4] bg-white text-[13px]"
          />
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="hidden"
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="h-[38px] w-full gap-[6px] rounded-[8px] border-[#D4B8A8] bg-white text-[12px] font-medium text-[#67003E] hover:bg-[#F8F0F5] hover:text-[#67003E]"
      >
        {uploading ? (
          <Loader2 className="h-[14px] w-[14px] animate-spin" />
        ) : value ? (
          <ImagePlus className="h-[14px] w-[14px]" />
        ) : (
          <UploadCloud className="h-[14px] w-[14px]" />
        )}
        {value ? `Replace ${label}` : `Upload ${label}`}
      </Button>
    </div>
  );
}

// ================= CONTENT GALLERY EDITOR =================

function ContentImagesEditor({
  images,
  onChange,
}: {
  images: ContentImage[];
  onChange: (imgs: ContentImage[]) => void;
}) {
  const [draftUrl, setDraftUrl] = useState("");
  const [draftAlt, setDraftAlt] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const add = () => {
    if (!draftUrl.trim()) {
      toast.error("Image URL is required");
      return;
    }
    onChange([...images, { url: draftUrl.trim(), alt: draftAlt.trim() }]);
    setDraftUrl("");
    setDraftAlt("");
  };

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const result = await fileUpload(file);
      const url = extractUploadedUrl(result);
      if (!url) {
        toast.error("Upload finished but no image URL was returned");
        return;
      }
      onChange([...images, { url, alt: draftAlt.trim() || file.name }]);
      setDraftAlt("");
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const remove = (idx: number) => onChange(images.filter((_, i) => i !== idx));

  const updateAlt = (idx: number, alt: string) =>
    onChange(images.map((img, i) => (i === idx ? { ...img, alt } : img)));

  return (
    <div className="rounded-[14px] border border-[#E4E4E4] p-[14px]">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-[#111111]">
          Gallery ({images.length})
        </h3>
      </div>

      {images.length > 0 && (
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((img, i) => (
            <div
              key={`${img.url}-${i}`}
              className="relative overflow-hidden rounded-[10px] border border-[#E4E4E4] bg-white"
            >
              <div className="relative aspect-[4/3] w-full bg-[#F8F0F5]">
                <Image
                  src={resolveImage(img.url)}
                  alt={img.alt || `Gallery image ${i + 1}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="absolute right-[6px] top-[6px] flex h-[26px] w-[26px] items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#DC2626]"
                  aria-label="Remove image"
                >
                  <X className="h-[13px] w-[13px]" />
                </button>
              </div>
              <div className="p-[8px]">
                <Input
                  value={img.alt}
                  onChange={(e) => updateAlt(i, e.target.value)}
                  placeholder="Alt text"
                  className="h-[32px] rounded-[8px] border-[#E4E4E4] text-[11px]"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <p className="mb-3 text-[12px] text-[#888888]">No gallery images yet.</p>
      )}

      <div className="rounded-[12px] border border-[#D4B8A8] bg-[#F8F0F5] p-[10px]">
        <div className="grid grid-cols-1 gap-2 xs:grid-cols-[1fr_1fr_auto]">
          <Input
            value={draftUrl}
            onChange={(e) => setDraftUrl(e.target.value)}
            placeholder="/images/services/equipment-5.jpg"
            className="h-[36px] rounded-[8px] border-[#E4E4E4] bg-white text-[12px]"
          />
          <Input
            value={draftAlt}
            onChange={(e) => setDraftAlt(e.target.value)}
            placeholder="Alt text"
            className="h-[36px] rounded-[8px] border-[#E4E4E4] bg-white text-[12px]"
          />
          <Button
            type="button"
            onClick={add}
            className="h-[36px] rounded-[8px] bg-[#67003E] px-3 text-[12px] text-white hover:bg-[#4F0030]"
          >
            <Plus className="h-[12px] w-[12px]" /> Add
          </Button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={upload}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="mt-2 h-[36px] w-full gap-[6px] rounded-[8px] border-[#D4B8A8] bg-white text-[12px] font-medium text-[#67003E] hover:bg-[#F8F0F5] hover:text-[#67003E]"
        >
          {uploading ? (
            <Loader2 className="h-[14px] w-[14px] animate-spin" />
          ) : (
            <UploadCloud className="h-[14px] w-[14px]" />
          )}
          Upload from device
        </Button>
      </div>
    </div>
  );
}

// ================= ITEM SHELL =================

function ItemShell({
  title,
  subtitle,
  onEdit,
  onRemove,
  onUp,
  onDown,
  canUp,
  canDown,
  children,
}: {
  title: string;
  subtitle?: string;
  onEdit: () => void;
  onRemove: () => void;
  onUp?: () => void;
  onDown?: () => void;
  canUp?: boolean;
  canDown?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-[10px] rounded-[12px] border border-[#ECECEC] bg-white p-[10px] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-2">
        {children}
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-[#111111]">
            {title}
          </p>
          {subtitle && (
            <p className="truncate text-[11px] text-[#888]">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-[6px] sm:shrink-0">
        {onUp && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onUp}
            disabled={!canUp}
            className="h-[30px] rounded-[8px] px-[8px] text-[11px]"
          >
            <ArrowUp className="h-3 w-3" />
          </Button>
        )}
        {onDown && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDown}
            disabled={!canDown}
            className="h-[30px] rounded-[8px] px-[8px] text-[11px]"
          >
            <ArrowDown className="h-3 w-3" />
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={onEdit}
          className="h-[30px] gap-[4px] rounded-[8px] border-[#D4B8A8] px-[8px] text-[11px] text-[#67003E] hover:bg-[#F8F0F5]"
        >
          <Pencil className="h-3 w-3" /> Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onRemove}
          className="h-[30px] rounded-[8px] border-[#F3D0D0] px-[8px] text-[11px] text-[#DC2626] hover:bg-[#FEF2F2]"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

// ================= MODAL SHELL =================

function ModalShell({
  open,
  onClose,
  title,
  children,
  maxWidth = "sm:max-w-[720px]",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[4px] sm:items-center sm:p-[20px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[94vh] w-full overflow-y-auto rounded-t-[24px] bg-white p-[18px] shadow-[0_30px_80px_rgba(0,0,0,0.25)] xs:p-[22px] sm:max-h-[92vh] sm:rounded-[28px] sm:p-[28px] ${maxWidth}`}
          >
            <div className="mb-[16px] flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-[#111111] sm:text-[22px]">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#F4F1EA] text-[#666666] hover:bg-[#EDE3D6]"
              >
                <X className="h-[17px] w-[17px]" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ================= MAIN PAGE =================

type ServiceListItem = {
  _id: string;
  slug: string;
  hero: { title: string; image: string };
  content: { title: string };
};

export default function ServiceDetailAdmin() {
  // list
  const [services, setServices] = useState<ServiceListItem[]>([]);
  const [listLoading, setListLoading] = useState(true);

  // selected service detail
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [entry, setEntry] = useState<ServiceDetail | null>(null);
  const [form, setForm] = useState<Payload>(EMPTY_FORM);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Expertise item sub-modal
  const [expModal, setExpModal] = useState(false);
  const [expDraft, setExpDraft] = useState<ExpertiseItem | null>(null);
  const [expIndex, setExpIndex] = useState<number | null>(null);

  // Why stat sub-modal
  const [statModal, setStatModal] = useState(false);
  const [statDraft, setStatDraft] = useState<WhyChooseUsStat | null>(null);
  const [statIndex, setStatIndex] = useState<number | null>(null);

  // ---------- LOAD ----------

  const fetchList = async () => {
    try {
      setListLoading(true);
      const res = await api.get<ServiceListItem[]>("/services");
      setServices(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load services"));
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const selectService = async (slug: string) => {
    if (slug === selectedSlug || detailLoading) return;
    try {
      setSelectedSlug(slug);
      setDetailLoading(true);
      setEntry(null);
      const res = await api.get<ServiceDetail>(`/services/${slug}`);
      setEntry(res.data);
      setForm(mapToForm(res.data));
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load service"));
      setEntry(null);
    } finally {
      setDetailLoading(false);
    }
  };

  // ---------- STATE UPDATE HELPERS ----------

  const patchSection = <K extends keyof Payload>(
    key: K,
    value: Partial<Payload[K]>
  ) => {
    setForm(
      (prev) =>
        ({
          ...prev,
          [key]: { ...prev[key], ...value },
        }) as Payload
    );
  };

  const updateItems = (fn: (items: ExpertiseItem[]) => ExpertiseItem[]) => {
    setForm((prev) => ({
      ...prev,
      expertise: { ...prev.expertise, items: fn(prev.expertise.items) },
    }));
  };

  const updateStats = (fn: (stats: WhyChooseUsStat[]) => WhyChooseUsStat[]) => {
    setForm((prev) => ({
      ...prev,
      whyChooseUs: {
        ...prev.whyChooseUs,
        stats: fn(prev.whyChooseUs.stats),
      },
    }));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    updateItems((items) => {
      const target = idx + dir;
      if (target < 0 || target >= items.length) return items;
      const next = [...items];
      [next[target], next[idx]] = [next[idx], next[target]];
      return reindexItems(next);
    });
  };

  const moveStat = (idx: number, dir: -1 | 1) => {
    updateStats((stats) => {
      const target = idx + dir;
      if (target < 0 || target >= stats.length) return stats;
      const next = [...stats];
      [next[target], next[idx]] = [next[idx], next[target]];
      return reindexStats(next);
    });
  };

  // ---------- EXPERTISE ITEM SUB-MODAL ----------

  const openExpCreate = () => {
    setExpDraft({
      title: "",
      description: "",
      icon: "",
      order: form.expertise.items.length,
    });
    setExpIndex(null);
    setExpModal(true);
  };

  const openExpEdit = (idx: number) => {
    setExpDraft({ ...form.expertise.items[idx] });
    setExpIndex(idx);
    setExpModal(true);
  };

  const saveExp = () => {
    if (!expDraft) return;
    if (!expDraft.title.trim()) {
      toast.error("Expertise title required");
      return;
    }
    // Parity with Home/About: icon is required
    if (!expDraft.icon.trim()) {
      toast.error("Expertise icon required");
      return;
    }
    const items = [...form.expertise.items];
    if (expIndex !== null) items[expIndex] = expDraft;
    else items.push(expDraft);
    updateItems(() => reindexItems(items));
    setExpModal(false);
    setExpDraft(null);
    setExpIndex(null);
  };

  const removeExp = (idx: number) => {
    updateItems((items) => reindexItems(items.filter((_, i) => i !== idx)));
  };

  // ---------- WHY STAT SUB-MODAL ----------

  const openStatCreate = () => {
    setStatDraft({
      label: "",
      percentage: 0,
      order: form.whyChooseUs.stats.length,
    });
    setStatIndex(null);
    setStatModal(true);
  };

  const openStatEdit = (idx: number) => {
    setStatDraft({ ...form.whyChooseUs.stats[idx] });
    setStatIndex(idx);
    setStatModal(true);
  };

  const saveStat = () => {
    if (!statDraft) return;
    if (!statDraft.label.trim()) {
      toast.error("Stat label required");
      return;
    }
    const stats = [...form.whyChooseUs.stats];
    if (statIndex !== null) stats[statIndex] = statDraft;
    else stats.push(statDraft);
    updateStats(() => reindexStats(stats));
    setStatModal(false);
    setStatDraft(null);
    setStatIndex(null);
  };

  const removeStat = (idx: number) => {
    updateStats((stats) => reindexStats(stats.filter((_, i) => i !== idx)));
  };

  // ---------- SAVE ----------

  const save = async () => {
    if (!selectedSlug) return;
    if (!form.hero.title.trim()) return toast.error("Hero title is required");
    if (!form.hero.image.trim()) return toast.error("Hero image is required");
    if (!form.content.title.trim())
      return toast.error("Content title is required");

    try {
      setSaving(true);
      // NOTE: subdocuments (expertise.items / whyChooseUs.stats) must NOT
      // include `_id` — the backend validator rejects it with a 400.
      const payload: Payload = {
        hero: form.hero,
        content: form.content,
        expertise: {
          ...form.expertise,
          items: form.expertise.items.map((item, idx) => ({
            title: item.title,
            description: item.description,
            icon: item.icon,
            order: idx,
          })),
        },
        whyChooseUs: {
          ...form.whyChooseUs,
          stats: form.whyChooseUs.stats.map((stat, idx) => ({
            label: stat.label,
            percentage: Number(stat.percentage) || 0,
            order: idx,
          })),
        },
      };

      const res = await api.patch<ServiceDetail>(
        `/services/${selectedSlug}`,
        payload
      );

      if (res.data && !Array.isArray(res.data)) {
        setEntry(res.data);
        setForm(mapToForm(res.data));
      } else {
        setEntry({ ...(entry as ServiceDetail), ...payload, slug: selectedSlug });
      }

      // keep the list in sync with edited titles/images
      setServices((prev) =>
        prev.map((s) =>
          s.slug === selectedSlug
            ? {
                ...s,
                hero: { title: form.hero.title, image: form.hero.image },
                content: { title: form.content.title },
              }
            : s
        )
      );
      toast.success("Service updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save service"));
    } finally {
      setSaving(false);
    }
  };

  // ---------- RENDER ----------

  return (
    <section className="min-h-screen bg-[#F8F0F5] px-[16px] py-[24px] xs:px-[20px] sm:px-[28px] sm:py-[36px] md:px-[36px] lg:px-[48px] lg:py-[48px] 2xl:px-[64px]">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "12px",
            background: "#111111",
            color: "#fff",
            fontSize: "14px",
          },
          success: { iconTheme: { primary: "#67003E", secondary: "#fff" } },
          error: { iconTheme: { primary: "#DC2626", secondary: "#fff" } },
        }}
      />

      {/* HEADER */}
      <div className="mx-auto flex max-w-[1400px] flex-col gap-[14px] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-[10px]">
          <Link
            href="/admin"
            className="inline-flex w-fit items-center gap-[6px] text-[13px] text-[#67003E] hover:underline"
          >
            <ArrowLeft className="h-[14px] w-[14px]" />
            Back
          </Link>
          <h1 className="text-[22px] font-semibold tracking-[-0.5px] text-[#111111] xs:text-[24px] sm:text-[28px]">
            {selectedSlug ? form.hero.title || selectedSlug : "Services"}
          </h1>
          {selectedSlug && (
            <p className="text-[12px] text-[#888888]">/services/{selectedSlug}</p>
          )}
        </div>

        {selectedSlug && (
          <Button
            onClick={save}
            disabled={saving || detailLoading || !entry}
            className="h-[46px] w-full gap-[8px] rounded-[14px] bg-[#67003E] px-[22px] text-[14px] font-medium text-white hover:bg-[#4F0030] sm:w-auto"
          >
            {saving ? (
              <Loader2 className="h-[16px] w-[16px] animate-spin" />
            ) : (
              <Save className="h-[16px] w-[16px]" />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        )}
      </div>

      <div className="mx-auto mt-[22px] grid max-w-[1400px] grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        {/* SERVICES LIST */}
        <Card className="h-fit rounded-[18px] border border-white/60 bg-white/80 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
          <CardContent className="p-[12px]">
            <h2 className="mb-2 px-[6px] text-[15px] font-semibold text-[#111111]">
              All Services {!listLoading && `(${services.length})`}
            </h2>

            {listLoading ? (
              <div className="flex min-h-[120px] items-center justify-center">
                <Loader2 className="h-[22px] w-[22px] animate-spin text-[#67003E]" />
              </div>
            ) : services.length === 0 ? (
              <p className="px-[6px] py-[12px] text-[12px] text-[#888888]">
                No services found.
              </p>
            ) : (
              <ul className="space-y-[6px]">
                {services.map((s) => {
                  const active = s.slug === selectedSlug;
                  return (
                    <li key={s._id}>
                      <button
                        type="button"
                        onClick={() => selectService(s.slug)}
                        className={`flex w-full items-center gap-[10px] rounded-[10px] border p-[8px] text-left transition ${
                          active
                            ? "border-[#67003E] bg-[#F8F0F5]"
                            : "border-transparent hover:bg-[#F8F0F5]"
                        }`}
                      >
                        <div className="relative h-[40px] w-[52px] shrink-0 overflow-hidden rounded-[6px] bg-[#E8D5E0]">
                          {s.hero?.image && (
                            <Image
                              src={resolveImage(s.hero.image)}
                              alt={s.hero.title}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          )}
                        </div>
                        <span className="text-[13px] font-medium text-[#111111]">
                          {s.hero?.title || s.slug}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* DETAIL */}
        <div>
          {!selectedSlug ? (
            <Card className="rounded-[20px] border border-dashed border-[#D4B8A8] bg-white/60">
              <CardContent className="p-[32px] text-center">
                <p className="text-[14px] font-medium text-[#333333]">
                  Select a service to edit
                </p>
              </CardContent>
            </Card>
          ) : detailLoading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <Loader2 className="h-[26px] w-[26px] animate-spin text-[#67003E]" />
            </div>
          ) : !entry ? (
            <Card className="rounded-[20px] border border-dashed border-[#D4B8A8] bg-white/60">
              <CardContent className="p-[32px] text-center">
                <p className="text-[14px] font-medium text-[#333333]">
                  Service not found
                </p>
                <p className="mt-[4px] text-[12px] text-[#888888]">
                  The slug &quot;{selectedSlug}&quot; could not be loaded.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[360px_1fr]">
              {/* HERO */}
              <div className="space-y-[14px]">
                <Card className="rounded-[18px] border border-white/60 bg-white/80 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
                  <CardContent className="p-[16px] sm:p-[20px]">
                    <h2 className="mb-3 text-[15px] font-semibold text-[#111111]">
                      Hero
                    </h2>
                    <div className="space-y-[12px]">
                      <div>
                        <Label className="mb-[6px] block text-[12px] font-medium text-[#2A2A2A]">
                          Title
                        </Label>
                        <Input
                          value={form.hero.title}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              hero: { ...form.hero, title: e.target.value },
                            })
                          }
                          placeholder="Equipment Rental"
                          className="h-[44px] rounded-[10px] border-[#E4E4E4] bg-white text-[13px]"
                        />
                      </div>

                      <SingleImageUpload
                        label="Hero Image"
                        value={form.hero.image}
                        altValue={form.hero.imageAlt}
                        onImageChange={(url) =>
                          setForm({
                            ...form,
                            hero: { ...form.hero, image: url },
                          })
                        }
                        onAltChange={(alt) =>
                          setForm({
                            ...form,
                            hero: { ...form.hero, imageAlt: alt },
                          })
                        }
                        placeholderAlt="Equipment Rental Banner"
                      />

                      <div className="grid grid-cols-1 gap-[10px] xs:grid-cols-2">
                        <div>
                          <Label className="mb-[6px] block text-[12px] font-medium text-[#2A2A2A]">
                            Breadcrumb Home
                          </Label>
                          <Input
                            value={form.hero.breadcrumbHome}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                hero: {
                                  ...form.hero,
                                  breadcrumbHome: e.target.value,
                                },
                              })
                            }
                            placeholder="Home"
                            className="h-[40px] rounded-[10px] border-[#E4E4E4] bg-white text-[13px]"
                          />
                        </div>
                        <div>
                          <Label className="mb-[6px] block text-[12px] font-medium text-[#2A2A2A]">
                            Home Link
                          </Label>
                          <Input
                            value={form.hero.breadcrumbHomeLink}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                hero: {
                                  ...form.hero,
                                  breadcrumbHomeLink: e.target.value,
                                },
                              })
                            }
                            placeholder="/"
                            className="h-[40px] rounded-[10px] border-[#E4E4E4] bg-white text-[13px]"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="mb-[6px] block text-[12px] font-medium text-[#2A2A2A]">
                          Breadcrumb Current
                        </Label>
                        <Input
                          value={form.hero.breadcrumbCurrent}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              hero: {
                                ...form.hero,
                                breadcrumbCurrent: e.target.value,
                              },
                            })
                          }
                          placeholder="Services"
                          className="h-[40px] rounded-[10px] border-[#E4E4E4] bg-white text-[13px]"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* CONTENT */}
              <div className="space-y-[14px]">
                <Card className="rounded-[18px] border border-white/60 bg-white/80 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
                  <CardContent className="p-[16px] sm:p-[20px]">
                    <h2 className="mb-3 text-[15px] font-semibold text-[#111111]">
                      Content
                    </h2>
                    <div className="space-y-[12px]">
                      <div>
                        <Label className="mb-[6px] block text-[12px] font-medium text-[#2A2A2A]">
                          Title
                        </Label>
                        <Input
                          value={form.content.title}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              content: {
                                ...form.content,
                                title: e.target.value,
                              },
                            })
                          }
                          placeholder="Equipment Rental"
                          className="h-[44px] rounded-[10px] border-[#E4E4E4] bg-white text-[13px]"
                        />
                      </div>
                      <div>
                        <Label className="mb-[6px] block text-[12px] font-medium text-[#2A2A2A]">
                          Description
                        </Label>
                        <Textarea
                          value={form.content.description}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              content: {
                                ...form.content,
                                description: e.target.value,
                              },
                            })
                          }
                          placeholder="Long-form description..."
                          rows={10}
                          className="rounded-[10px] border-[#E4E4E4] bg-white text-[13px] focus-visible:ring-[#67003E]/30"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-[18px] border border-white/60 bg-white/80 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
                  <CardContent className="p-[16px] sm:p-[20px]">
                    <ContentImagesEditor
                      images={form.content.images}
                      onChange={(imgs) =>
                        setForm({
                          ...form,
                          content: { ...form.content, images: imgs },
                        })
                      }
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= EXPERTISE SECTION ================= */}
      {selectedSlug && entry && !detailLoading && (
        <div className="mx-auto mt-[18px] max-w-[1400px]">
          <Card className="rounded-[18px] border border-white/60 bg-white/80 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
            <CardContent className="p-[16px] sm:p-[20px]">
              <h2 className="mb-3 text-[15px] font-semibold text-[#111111]">
                Expertise
              </h2>

              <div className="grid grid-cols-1 gap-[10px] xs:grid-cols-2">
                <FormField
                  label="Tagline"
                  value={form.expertise.tagline}
                  onChange={(v) => patchSection("expertise", { tagline: v })}
                  placeholder="Our Expertise"
                />
                <FormField
                  label="Title"
                  value={form.expertise.title}
                  onChange={(v) => patchSection("expertise", { title: v })}
                  placeholder="Delivering The Support Every Project Needs"
                />
              </div>

              <div className="mt-4 flex flex-col gap-[10px] xs:flex-row xs:items-center xs:justify-between">
                <h3 className="text-[14px] font-semibold text-[#111]">
                  Items ({form.expertise.items.length})
                </h3>
                <Button
                  type="button"
                  onClick={openExpCreate}
                  className="h-[38px] w-full gap-[6px] rounded-[10px] bg-[#67003E] text-[13px] font-medium text-white hover:bg-[#4F0030] xs:w-auto"
                >
                  <Plus className="h-[14px] w-[14px]" /> Add Item
                </Button>
              </div>

              <div className="mt-3 space-y-[10px]">
                {form.expertise.items.length === 0 && (
                  <p className="text-[12px] text-[#888]">No items yet.</p>
                )}
                {form.expertise.items.map((it, i) => (
                  <ItemShell
                    key={it._id || i}
                    title={it.title || "Untitled item"}
                    subtitle={it.description}
                    onEdit={() => openExpEdit(i)}
                    onRemove={() => removeExp(i)}
                    onUp={() => moveItem(i, -1)}
                    onDown={() => moveItem(i, 1)}
                    canUp={i > 0}
                    canDown={i < form.expertise.items.length - 1}
                  >
                    {it.icon && (
                      <div className="relative h-[36px] w-[36px] shrink-0 overflow-hidden rounded-[8px] bg-[#F8F0F5]">
                        <Image
                          src={resolveImage(it.icon)}
                          alt={it.title || "icon"}
                          fill
                          unoptimized
                          className="object-contain p-[2px]"
                        />
                      </div>
                    )}
                  </ItemShell>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ================= WHY CHOOSE US SECTION ================= */}
      {selectedSlug && entry && !detailLoading && (
        <div className="mx-auto mt-[18px] max-w-[1400px]">
          <Card className="rounded-[18px] border border-white/60 bg-white/80 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
            <CardContent className="p-[16px] sm:p-[20px]">
              <h2 className="mb-3 text-[15px] font-semibold text-[#111111]">
                Why Choose Us
              </h2>

              <div className="grid grid-cols-1 gap-[10px] xs:grid-cols-2">
                <FormField
                  label="Tagline"
                  value={form.whyChooseUs.tagline}
                  onChange={(v) => patchSection("whyChooseUs", { tagline: v })}
                  placeholder="Why Choose Us"
                />
                <FormField
                  label="Title"
                  value={form.whyChooseUs.title}
                  onChange={(v) => patchSection("whyChooseUs", { title: v })}
                  placeholder="Built To Support Every Project With Confidence"
                />
              </div>

              <FormField
                label="Description"
                value={form.whyChooseUs.description}
                onChange={(v) =>
                  patchSection("whyChooseUs", { description: v })
                }
                placeholder="We bring together skilled people..."
                textarea
                rows={4}
                className="mt-3"
              />

              <div className="mt-3">
                <SingleImageUpload
                  label="Image"
                  value={form.whyChooseUs.image}
                  altValue={form.whyChooseUs.imageAlt}
                  onImageChange={(url) =>
                    patchSection("whyChooseUs", { image: url })
                  }
                  onAltChange={(alt) =>
                    patchSection("whyChooseUs", { imageAlt: alt })
                  }
                  placeholderAlt="Safety Handshake"
                  previewHeight="h-[160px]"
                />
              </div>

              <div className="mt-4 flex flex-col gap-[10px] xs:flex-row xs:items-center xs:justify-between">
                <h3 className="text-[14px] font-semibold text-[#111]">
                  Stats ({form.whyChooseUs.stats.length})
                </h3>
                <Button
                  type="button"
                  onClick={openStatCreate}
                  className="h-[38px] w-full gap-[6px] rounded-[10px] bg-[#67003E] text-[13px] font-medium text-white hover:bg-[#4F0030] xs:w-auto"
                >
                  <Plus className="h-[14px] w-[14px]" /> Add Stat
                </Button>
              </div>

              <div className="mt-3 space-y-[10px]">
                {form.whyChooseUs.stats.length === 0 && (
                  <p className="text-[12px] text-[#888]">No stats yet.</p>
                )}
                {form.whyChooseUs.stats.map((s, i) => (
                  <ItemShell
                    key={s._id || i}
                    title={s.label || "Untitled stat"}
                    subtitle={`${s.percentage}%`}
                    onEdit={() => openStatEdit(i)}
                    onRemove={() => removeStat(i)}
                    onUp={() => moveStat(i, -1)}
                    onDown={() => moveStat(i, 1)}
                    canUp={i > 0}
                    canDown={i < form.whyChooseUs.stats.length - 1}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ================= EXPERTISE ITEM SUB-MODAL ================= */}
      <ModalShell
        open={expModal && !!expDraft}
        onClose={() => {
          setExpModal(false);
          setExpDraft(null);
          setExpIndex(null);
        }}
        title={expIndex !== null ? "Edit Expertise Item" : "New Expertise Item"}
        maxWidth="sm:max-w-[640px]"
      >
        {expDraft && (
          <div className="space-y-[12px]">
            <FormField
              label="Title *"
              value={expDraft.title}
              onChange={(v) => setExpDraft({ ...expDraft, title: v })}
              placeholder="Site Solutions"
            />
            <FormField
              label="Description"
              value={expDraft.description}
              onChange={(v) => setExpDraft({ ...expDraft, description: v })}
              placeholder="Practical site support..."
              textarea
              rows={3}
            />
            <SingleImageUpload
              label="Icon Image *"
              value={expDraft.icon}
              onImageChange={(url) => setExpDraft({ ...expDraft, icon: url })}
              placeholderAlt="Site Solutions Icon"
              previewHeight="h-[120px]"
              showAltField={false}
            />

            <div className="flex flex-col gap-[10px] pt-[4px] xs:flex-row xs:justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setExpModal(false);
                  setExpDraft(null);
                  setExpIndex(null);
                }}
                className="h-[44px] rounded-[12px] border-[#E4E4E4] bg-white text-[14px] text-[#666]"
              >
                Cancel
              </Button>
              <Button
                onClick={saveExp}
                className="h-[44px] rounded-[12px] bg-[#67003E] px-[22px] text-[14px] font-medium text-white hover:bg-[#4F0030]"
              >
                {expIndex !== null ? "Save Item" : "Add Item"}
              </Button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* ================= WHY STAT SUB-MODAL ================= */}
      <ModalShell
        open={statModal && !!statDraft}
        onClose={() => {
          setStatModal(false);
          setStatDraft(null);
          setStatIndex(null);
        }}
        title={statIndex !== null ? "Edit Stat" : "New Stat"}
        maxWidth="sm:max-w-[560px]"
      >
        {statDraft && (
          <div className="space-y-[12px]">
            <FormField
              label="Label *"
              value={statDraft.label}
              onChange={(v) => setStatDraft({ ...statDraft, label: v })}
              placeholder="Quality Work"
            />
            <FormField
              label="Percentage"
              type="number"
              value={String(statDraft.percentage)}
              onChange={(v) => {
                const num = Math.max(0, Math.min(100, Number(v) || 0));
                setStatDraft({ ...statDraft, percentage: num });
              }}
              placeholder="95"
            />
            <div className="flex flex-col gap-[10px] pt-[4px] xs:flex-row xs:justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setStatModal(false);
                  setStatDraft(null);
                  setStatIndex(null);
                }}
                className="h-[44px] rounded-[12px] border-[#E4E4E4] bg-white text-[14px] text-[#666]"
              >
                Cancel
              </Button>
              <Button
                onClick={saveStat}
                className="h-[44px] rounded-[12px] bg-[#67003E] px-[22px] text-[14px] font-medium text-white hover:bg-[#4F0030]"
              >
                {statIndex !== null ? "Save Stat" : "Add Stat"}
              </Button>
            </div>
          </div>
        )}
      </ModalShell>
    </section>
  );
}