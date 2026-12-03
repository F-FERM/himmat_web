"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

// ================= CONFIG =================

const ENDPOINT = "/about-page";
const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "";

// ================= TYPES =================

interface Hero {
  title: string;
  image: string;
  imageAlt: string;
  breadcrumbHome: string;
  breadcrumbHomeLink: string;
  breadcrumbCurrent: string;
}

interface BuiltForProgress {
  companyName: string;
  title: string;
  image: string;
  imageAlt: string;
  yearsNumber: string;
  yearsLabel: string;
  description: string;
}

interface ExpertiseItem {
  _id?: string;
  title: string;
  description: string;
  icon: string;
  order: number;
}

interface Expertise {
  tagline: string;
  title: string;
  items: ExpertiseItem[];
}

interface CtaBanner {
  subtitle: string;
  title: string;
  image: string;
  imageAlt: string;
  buttonText: string;
  buttonLink: string;
}

interface WhyChooseUsStat {
  _id?: string;
  label: string;
  percentage: number;
  order: number;
}

interface WhyChooseUs {
  tagline: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  stats: WhyChooseUsStat[];
}

interface AboutData {
  _id?: string;
  hero: Hero;
  builtForProgress: BuiltForProgress;
  expertise: Expertise;
  ctaBanner: CtaBanner;
  whyChooseUs: WhyChooseUs;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

interface AboutPayload {
  hero: Hero;
  builtForProgress: BuiltForProgress;
  expertise: Expertise;
  ctaBanner: CtaBanner;
  whyChooseUs: WhyChooseUs;
}

type ModalKey = null | "hero" | "built" | "expertise" | "cta" | "why";

const EMPTY_FORM: AboutPayload = {
  hero: {
    title: "",
    image: "",
    imageAlt: "",
    breadcrumbHome: "Home",
    breadcrumbHomeLink: "/",
    breadcrumbCurrent: "About",
  },
  builtForProgress: {
    companyName: "",
    title: "",
    image: "",
    imageAlt: "",
    yearsNumber: "",
    yearsLabel: "",
    description: "",
  },
  expertise: {
    tagline: "Our Expertise",
    title: "",
    items: [],
  },
  ctaBanner: {
    subtitle: "",
    title: "",
    image: "",
    imageAlt: "",
    buttonText: "",
    buttonLink: "",
  },
  whyChooseUs: {
    tagline: "Why Choose Us",
    title: "",
    description: "",
    image: "",
    imageAlt: "",
    stats: [],
  },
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
    const msg = err.response.data.message;
    // Backend sometimes returns an array of strings (validation errors)
    if (Array.isArray(msg)) return msg.join(" · ");
    return String(msg);
  }
  return fallback;
}

/**
 * Pulls the uploaded file URL out of whatever shape the upload API returns:
 *  - "https://..."                      (plain string)
 *  - { url } / { path } / { filePath }  (flat object)
 *  - { data: { url } }                  (wrapped object)
 */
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

/**
 * Normalises any API response shape into a single AboutData (or null):
 *  - []                      -> null
 *  - [ {...} ]               -> first item
 *  - { data: {...} }         -> inner data (wrapped responses)
 *  - { data: [ {...} ] }     -> first inner item
 *  - {}                      -> null
 */
function unwrapEntry(raw: unknown): AboutData | null {
  if (!raw) return null;

  let candidate: unknown = raw;

  if (Array.isArray(candidate)) {
    candidate = candidate[0];
  }

  if (
    candidate &&
    typeof candidate === "object" &&
    "data" in candidate &&
    !("hero" in candidate) &&
    !("_id" in candidate)
  ) {
    const inner = (candidate as { data: unknown }).data;
    candidate = Array.isArray(inner) ? inner[0] : inner;
  }

  if (!candidate || typeof candidate !== "object") return null;
  if (Object.keys(candidate as object).length === 0) return null;

  return candidate as AboutData;
}

function mapEntryToForm(
  entry: Partial<AboutData> | null | undefined
): AboutPayload {
  return {
    hero: { ...EMPTY_FORM.hero, ...(entry?.hero || {}) },
    builtForProgress: {
      ...EMPTY_FORM.builtForProgress,
      ...(entry?.builtForProgress || {}),
    },
    expertise: {
      ...EMPTY_FORM.expertise,
      ...(entry?.expertise || {}),
      items: (entry?.expertise?.items || []).map((i, idx) => ({
        ...i,
        order: typeof i.order === "number" ? i.order : idx,
      })),
    },
    ctaBanner: { ...EMPTY_FORM.ctaBanner, ...(entry?.ctaBanner || {}) },
    whyChooseUs: {
      ...EMPTY_FORM.whyChooseUs,
      ...(entry?.whyChooseUs || {}),
      stats: (entry?.whyChooseUs?.stats || []).map((s, idx) => ({
        ...s,
        order: typeof s.order === "number" ? s.order : idx,
      })),
    },
  };
}

function reindexItems(items: ExpertiseItem[]): ExpertiseItem[] {
  return items.map((item, idx) => ({ ...item, order: idx }));
}
function reindexStats(stats: WhyChooseUsStat[]): WhyChooseUsStat[] {
  return stats.map((stat, idx) => ({ ...stat, order: idx }));
}

// ================= REUSABLE FORM FIELD =================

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
          className="h-[46px] rounded-[12px] border-[#E4E4E4] bg-white text-[14px] focus-visible:ring-[#67003E]/30 sm:h-[48px]"
        />
      )}
    </div>
  );
}

// ================= IMAGE UPLOAD FIELD =================

function ImageUploadField({
  label,
  value,
  altValue,
  onImageChange,
  onAltChange,
  placeholderAlt = "Image alt text",
  previewHeight = "h-[140px]",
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
      console.log("[Upload] raw result:", result);

      const url = extractUploadedUrl(result);
      if (!url) {
        toast.error("Upload finished but no image URL was returned");
        return;
      }

      onImageChange(url);
      toast.success(`${label} uploaded`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to upload image"));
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
            <X className="h-[11px] w-[11px]" />
            Remove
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
        <FormField
          label="Alt Text"
          value={altValue || ""}
          onChange={onAltChange}
          placeholder={placeholderAlt}
          className="mb-2"
        />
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

// ================= ARRAY ITEM SHELL =================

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
            ↑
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
            ↓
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
          <Trash2 className="h-3 w-3" /> Delete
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
  footerNote,
  showDoneButtons = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
  footerNote?: boolean;
  showDoneButtons?: boolean;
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

            {/* Done does NOT save to the server */}
            {footerNote !== false && (
              <p className="mt-[16px] rounded-[10px] bg-[#F8F0F5] px-[12px] py-[8px] text-[12px] text-[#67003E]">
                Changes are kept locally. Click <b>Save Changes / Create Page</b>{" "}
                at the top of the page to send them to the server.
              </p>
            )}

            {showDoneButtons && (
              <div className="mt-[12px] flex flex-col gap-[10px] pt-[4px] xs:flex-row xs:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="h-[46px] rounded-[12px] border-[#E4E4E4] bg-white px-[18px] text-[14px] text-[#666666]"
                >
                  Close
                </Button>
                <Button
                  type="button"
                  onClick={onClose}
                  className="h-[46px] rounded-[12px] bg-[#67003E] px-[22px] text-[14px] font-medium text-white hover:bg-[#4F0030]"
                >
                  Done
                </Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ================= SHARED STYLES =================

const CARD_CLASS =
  "group overflow-hidden rounded-[18px] border border-white/60 bg-white/80 shadow-[0_10px_40px_rgba(0,0,0,0.06)] sm:rounded-[22px]";
const EDIT_BTN_CLASS =
  "h-[38px] w-full gap-[6px] rounded-[10px] bg-[#67003E] text-[13px] font-medium text-white hover:bg-[#4F0030]";
const BADGE_CLASS =
  "absolute left-[12px] top-[12px] rounded-full bg-[#67003E]/90 px-[10px] py-[5px] text-[11px] font-medium text-white backdrop-blur-sm";

// ================= MAIN PAGE =================

export default function AboutPageAdmin() {
  const [entry, setEntry] = useState<AboutData | null>(null);
  const [form, setForm] = useState<AboutPayload>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [openModal, setOpenModal] = useState<ModalKey>(null);

  // Expertise item sub-modal
  const [expModal, setExpModal] = useState(false);
  const [expDraft, setExpDraft] = useState<ExpertiseItem | null>(null);
  const [expIndex, setExpIndex] = useState<number | null>(null);

  // Why-Choose-Us stat sub-modal
  const [statModal, setStatModal] = useState(false);
  const [statDraft, setStatDraft] = useState<WhyChooseUsStat | null>(null);
  const [statIndex, setStatIndex] = useState<number | null>(null);

  // ---------- STATE UPDATE HELPERS ----------

  const patchSection = <K extends keyof AboutPayload>(
    key: K,
    value: Partial<AboutPayload[K]>
  ) => {
    setForm(
      (prev) =>
        ({
          ...prev,
          [key]: { ...prev[key], ...value },
        }) as AboutPayload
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

  // ---------- EXPERTISE ITEM SUB-MODAL HANDLERS ----------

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
    // Parity with Home Page: icon is required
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

  // ---------- WHY STAT SUB-MODAL HANDLERS ----------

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

  // ---------- LOAD ----------

  const fetchEntry = async () => {
    try {
      setLoading(true);
      const res = await api.get(ENDPOINT);
      const data = unwrapEntry(res.data);
      console.log("[AboutAdmin] GET result:", data);

      // Only treat as "existing" if it has an _id
      if (data && data._id) {
        setEntry(data);
        setForm(mapEntryToForm(data));
      } else {
        setEntry(null);
        setForm(mapEntryToForm(data));
        toast("No About page yet — fill in the form to create one");
      }
    } catch (err) {
      const status =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { status?: number } }).response?.status
          : undefined;
      if (status === 404) {
        setEntry(null);
        setForm(EMPTY_FORM);
        toast("No About page yet — fill in the form to create one");
      } else {
        console.error("[AboutAdmin] GET failed:", err);
        toast.error(getErrorMessage(err, "Failed to load About page"));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- VALIDATION ----------

  const validate = (): { section: ModalKey; message: string } | null => {
    if (!form.hero.title.trim())
      return { section: "hero", message: "Hero → Title is required" };
    if (!form.hero.image.trim())
      return { section: "hero", message: "Hero → Image is required" };
    if (!form.builtForProgress.title.trim())
      return {
        section: "built",
        message: "Built For Progress → Title is required",
      };
    if (!form.builtForProgress.image.trim())
      return {
        section: "built",
        message: "Built For Progress → Image is required",
      };
    return null;
  };

  // ---------- SAVE ----------

  const handleSave = async () => {
    const problem = validate();
    if (problem) {
      console.warn("[AboutAdmin] Validation blocked save:", problem.message);
      toast.error(problem.message, { duration: 5000 });
      setOpenModal(problem.section);
      return;
    }

    const isUpdate = !!entry?._id;

    try {
      setSaving(true);

      // NOTE: subdocuments (expertise.items / whyChooseUs.stats) must NOT
      // include `_id` — the backend validator rejects it with a 400.
      // We rebuild each subdoc object explicitly without `_id`.
      const payload: AboutPayload = {
        hero: form.hero,
        builtForProgress: form.builtForProgress,
        expertise: {
          ...form.expertise,
          items: form.expertise.items.map((item, idx) => ({
            title: item.title,
            description: item.description,
            icon: item.icon,
            order: idx,
          })),
        },
        ctaBanner: form.ctaBanner,
        whyChooseUs: {
          ...form.whyChooseUs,
          stats: form.whyChooseUs.stats.map((stat, idx) => ({
            label: stat.label,
            percentage: Number(stat.percentage) || 0,
            order: idx,
          })),
        },
      };

      console.log(
        `[AboutAdmin] ${isUpdate ? "PATCH" : "POST"} ${ENDPOINT}`,
        payload
      );

      if (isUpdate) {
        const res = await api.patch(ENDPOINT, payload);
        console.log("[AboutAdmin] PATCH response:", res.data);
        const updated = unwrapEntry(res.data);
        if (updated && updated._id) {
          setEntry(updated);
          setForm(mapEntryToForm(updated));
        } else {
          setEntry({ ...(entry as AboutData), ...payload });
        }
        toast.success("About page updated");
      } else {
        const res = await api.post(ENDPOINT, payload);
        console.log("[AboutAdmin] POST response:", res.data);
        const created = unwrapEntry(res.data);
        if (created && created._id) {
          setEntry(created);
          setForm(mapEntryToForm(created));
        } else {
          await fetchEntry();
        }
        toast.success("About page created");
      }
    } catch (err) {
      console.error("[AboutAdmin] Save failed:", err);
      toast.error(getErrorMessage(err, "Failed to save About page"), {
        duration: 5000,
      });
    } finally {
      setSaving(false);
    }
  };

  // ---------- TOGGLE ACTIVE ----------

  const toggleActive = async () => {
    if (!entry?._id) {
      toast.error("Save the page first");
      return;
    }
    try {
      setToggling(true);
      const next = !entry.isActive;
      await api.patch(ENDPOINT, { isActive: next });
      setEntry({ ...entry, isActive: next });
      toast.success(next ? "Page activated" : "Page deactivated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    } finally {
      setToggling(false);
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
      <div className="mx-auto flex max-w-[1600px] flex-col gap-[14px] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.5px] text-[#111111] xs:text-[24px] sm:text-[28px] lg:text-[32px]">
            About Page
          </h1>
          <p className="mt-[6px] text-[13px] leading-[1.6] text-[#666666] sm:text-[14px]">
            Manage the Hero, Built For Progress, Expertise, CTA Banner, and Why
            Choose Us sections.
          </p>
        </div>

        <div className="flex flex-col gap-[10px] xs:flex-row xs:items-center">
          {entry?._id && (
            <div className="flex items-center gap-[8px] rounded-[12px] border border-[#E4E4E4] bg-white px-[12px] py-[10px]">
              <span className="text-[12px] font-medium text-[#111]">
                Active
              </span>
              <Switch
                checked={!!entry.isActive}
                onCheckedChange={toggleActive}
                disabled={toggling}
              />
            </div>
          )}
          <Button
            type="button"
            onClick={handleSave}
            disabled={saving || loading}
            className="h-[46px] w-full gap-[8px] rounded-[14px] bg-[#67003E] px-[22px] text-[14px] font-medium text-white hover:bg-[#4F0030] sm:w-auto"
          >
            {saving ? (
              <Loader2 className="h-[16px] w-[16px] animate-spin" />
            ) : (
              <Save className="h-[16px] w-[16px]" />
            )}
            {saving ? "Saving..." : entry?._id ? "Save Changes" : "Create Page"}
          </Button>
        </div>
      </div>

      {/* LIST */}
      <div className="mx-auto mt-[22px] max-w-[1600px] sm:mt-[28px]">
        {loading ? (
          <div className="flex min-h-[200px] items-center justify-center">
            <Loader2 className="h-[26px] w-[26px] animate-spin text-[#67003E]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* HERO CARD */}
            <Card className={CARD_CLASS}>
              <div className="relative h-[160px] w-full overflow-hidden bg-[#E8D5E0] sm:h-[180px]">
                {form.hero.image ? (
                  <Image
                    src={resolveImage(form.hero.image)}
                    alt={form.hero.imageAlt || form.hero.title}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon className="h-[26px] w-[26px] text-[#67003E]/40" />
                  </div>
                )}
                <span className={BADGE_CLASS}>Hero</span>
              </div>
              <CardContent className="p-[16px] sm:p-[20px]">
                <h3 className="text-[16px] font-semibold text-[#111111] sm:text-[18px]">
                  {form.hero.title || "Hero Section"}
                </h3>
                <p className="mt-[4px] text-[12px] text-[#666666] sm:text-[13px]">
                  Breadcrumb: {form.hero.breadcrumbHome} /{" "}
                  {form.hero.breadcrumbCurrent}
                </p>
                <div className="mt-[14px]">
                  <Button
                    type="button"
                    onClick={() => setOpenModal("hero")}
                    className={EDIT_BTN_CLASS}
                  >
                    Edit Hero
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* BUILT FOR PROGRESS CARD */}
            <Card className={CARD_CLASS}>
              <div className="relative h-[160px] w-full overflow-hidden bg-[#E8D5E0] sm:h-[180px]">
                {form.builtForProgress.image ? (
                  <Image
                    src={resolveImage(form.builtForProgress.image)}
                    alt={
                      form.builtForProgress.imageAlt ||
                      form.builtForProgress.title
                    }
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon className="h-[26px] w-[26px] text-[#67003E]/40" />
                  </div>
                )}
                <span className={BADGE_CLASS}>Built For Progress</span>
                {form.builtForProgress.yearsNumber && (
                  <span className="absolute right-[12px] top-[12px] rounded-full bg-white/90 px-[10px] py-[5px] text-[11px] font-semibold text-[#67003E] backdrop-blur-sm">
                    {form.builtForProgress.yearsNumber}
                  </span>
                )}
              </div>
              <CardContent className="p-[16px] sm:p-[20px]">
                <h3 className="text-[16px] font-semibold text-[#111111] sm:text-[18px]">
                  {form.builtForProgress.title || "Built For Progress"}
                </h3>
                <p className="mt-[4px] text-[12px] text-[#666666] sm:text-[13px]">
                  {form.builtForProgress.companyName || "Company name"}
                </p>
                <div className="mt-[14px]">
                  <Button
                    type="button"
                    onClick={() => setOpenModal("built")}
                    className={EDIT_BTN_CLASS}
                  >
                    Edit Built For Progress
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* EXPERTISE CARD */}
            <Card className={CARD_CLASS}>
              <div className="relative flex h-[160px] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#67003E] to-[#4F0030] sm:h-[180px]">
                <div className="text-center text-white">
                  <p className="text-[11px] font-medium uppercase tracking-[1.5px] text-white/70">
                    {form.expertise.tagline || "Our Expertise"}
                  </p>
                  <p className="mt-[6px] text-[18px] font-semibold sm:text-[20px]">
                    {form.expertise.items.length}{" "}
                    {form.expertise.items.length === 1 ? "Item" : "Items"}
                  </p>
                </div>
                <span className="absolute left-[12px] top-[12px] rounded-full bg-white/20 px-[10px] py-[5px] text-[11px] font-medium text-white backdrop-blur-sm">
                  Expertise
                </span>
              </div>
              <CardContent className="p-[16px] sm:p-[20px]">
                <h3 className="text-[16px] font-semibold text-[#111111] sm:text-[18px]">
                  {form.expertise.title ||
                    "Delivering The Support Every Project Needs"}
                </h3>
                <p className="mt-[4px] text-[12px] text-[#666666] sm:text-[13px]">
                  {form.expertise.items.length} item
                  {form.expertise.items.length === 1 ? "" : "s"} configured
                </p>
                <div className="mt-[14px]">
                  <Button
                    type="button"
                    onClick={() => setOpenModal("expertise")}
                    className={EDIT_BTN_CLASS}
                  >
                    Edit Expertise
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* CTA BANNER CARD */}
            <Card className={CARD_CLASS}>
              <div className="relative h-[160px] w-full overflow-hidden bg-[#E8D5E0] sm:h-[180px]">
                {form.ctaBanner.image ? (
                  <Image
                    src={resolveImage(form.ctaBanner.image)}
                    alt={form.ctaBanner.imageAlt || form.ctaBanner.title}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon className="h-[26px] w-[26px] text-[#67003E]/40" />
                  </div>
                )}
                <span className={BADGE_CLASS}>CTA Banner</span>
                {form.ctaBanner.buttonText && (
                  <span className="absolute bottom-[12px] right-[12px] rounded-full bg-white/90 px-[10px] py-[5px] text-[11px] font-semibold text-[#67003E] backdrop-blur-sm">
                    {form.ctaBanner.buttonText}
                  </span>
                )}
              </div>
              <CardContent className="p-[16px] sm:p-[20px]">
                <h3 className="text-[16px] font-semibold text-[#111111] sm:text-[18px]">
                  {form.ctaBanner.title || "CTA Banner"}
                </h3>
                <p className="mt-[4px] text-[12px] text-[#666666] sm:text-[13px]">
                  {form.ctaBanner.subtitle || "Subtitle"}
                </p>
                <div className="mt-[14px]">
                  <Button
                    type="button"
                    onClick={() => setOpenModal("cta")}
                    className={EDIT_BTN_CLASS}
                  >
                    Edit CTA Banner
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* WHY CHOOSE US CARD */}
            <Card className={`${CARD_CLASS} xl:col-span-2`}>
              <div className="grid grid-cols-1 sm:grid-cols-2">
                <div className="relative h-[160px] w-full overflow-hidden bg-[#E8D5E0] sm:h-full sm:min-h-[180px]">
                  {form.whyChooseUs.image ? (
                    <Image
                      src={resolveImage(form.whyChooseUs.image)}
                      alt={form.whyChooseUs.imageAlt || form.whyChooseUs.title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <ImageIcon className="h-[26px] w-[26px] text-[#67003E]/40" />
                    </div>
                  )}
                  <span className={BADGE_CLASS}>Why Choose Us</span>
                </div>
                <CardContent className="p-[16px] sm:p-[20px]">
                  <h3 className="text-[16px] font-semibold text-[#111111] sm:text-[18px]">
                    {form.whyChooseUs.title || "Why Choose Us"}
                  </h3>
                  <p className="mt-[4px] text-[12px] text-[#666666] sm:text-[13px]">
                    {form.whyChooseUs.tagline || "Tagline"} ·{" "}
                    {form.whyChooseUs.stats.length} stat
                    {form.whyChooseUs.stats.length === 1 ? "" : "s"}
                  </p>
                  <div className="mt-[12px] flex flex-wrap gap-[6px]">
                    {form.whyChooseUs.stats.slice(0, 3).map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded-full bg-[#F8F0F5] px-[9px] py-[4px] text-[11px] font-medium text-[#67003E]"
                      >
                        {s.label || "Stat"}: {s.percentage}%
                      </span>
                    ))}
                  </div>
                  <div className="mt-[14px]">
                    <Button
                      type="button"
                      onClick={() => setOpenModal("why")}
                      className={EDIT_BTN_CLASS}
                    >
                      Edit Why Choose Us
                    </Button>
                  </div>
                </CardContent>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* ================= HERO MODAL ================= */}
      <ModalShell
        open={openModal === "hero"}
        onClose={() => setOpenModal(null)}
        title="Edit Hero"
      >
        <div className="space-y-[14px]">
          <FormField
            label="Title *"
            value={form.hero.title}
            onChange={(v) => patchSection("hero", { title: v })}
            placeholder="Who We Are"
          />
          <ImageUploadField
            label="Hero Image *"
            value={form.hero.image}
            altValue={form.hero.imageAlt}
            onImageChange={(url) => patchSection("hero", { image: url })}
            onAltChange={(alt) => patchSection("hero", { imageAlt: alt })}
            placeholderAlt="Business Handshake"
            previewHeight="h-[160px]"
          />
          <div className="rounded-[12px] border border-[#E4E4E4] p-[14px]">
            <h3 className="mb-3 text-[14px] font-semibold text-[#111111]">
              Breadcrumb
            </h3>
            <div className="grid grid-cols-1 gap-[10px] xs:grid-cols-2">
              <FormField
                label="Home Label"
                value={form.hero.breadcrumbHome}
                onChange={(v) => patchSection("hero", { breadcrumbHome: v })}
                placeholder="Home"
              />
              <FormField
                label="Home Link"
                value={form.hero.breadcrumbHomeLink}
                onChange={(v) =>
                  patchSection("hero", { breadcrumbHomeLink: v })
                }
                placeholder="/"
              />
            </div>
            <FormField
              label="Current Page"
              value={form.hero.breadcrumbCurrent}
              onChange={(v) => patchSection("hero", { breadcrumbCurrent: v })}
              placeholder="About"
              className="mt-3"
            />
          </div>
        </div>
      </ModalShell>

      {/* ================= BUILT FOR PROGRESS MODAL ================= */}
      <ModalShell
        open={openModal === "built"}
        onClose={() => setOpenModal(null)}
        title="Edit Built For Progress"
        maxWidth="sm:max-w-[800px]"
      >
        <div className="space-y-[14px]">
          <FormField
            label="Company Name"
            value={form.builtForProgress.companyName}
            onChange={(v) => patchSection("builtForProgress", { companyName: v })}
            placeholder="Himmat Contracting Company"
          />
          <FormField
            label="Title *"
            value={form.builtForProgress.title}
            onChange={(v) => patchSection("builtForProgress", { title: v })}
            placeholder="Built For Progress"
          />
          <ImageUploadField
            label="Image *"
            value={form.builtForProgress.image}
            altValue={form.builtForProgress.imageAlt}
            onImageChange={(url) =>
              patchSection("builtForProgress", { image: url })
            }
            onAltChange={(alt) =>
              patchSection("builtForProgress", { imageAlt: alt })
            }
            placeholderAlt="Engineers reviewing plans on site"
            previewHeight="h-[160px]"
          />
          <div className="grid grid-cols-1 gap-[10px] xs:grid-cols-2">
            <FormField
              label="Years Number"
              value={form.builtForProgress.yearsNumber}
              onChange={(v) =>
                patchSection("builtForProgress", { yearsNumber: v })
              }
              placeholder="4+"
            />
            <FormField
              label="Years Label"
              value={form.builtForProgress.yearsLabel}
              onChange={(v) =>
                patchSection("builtForProgress", { yearsLabel: v })
              }
              placeholder="Years Of Experience"
            />
          </div>
          <FormField
            label="Description"
            value={form.builtForProgress.description}
            onChange={(v) =>
              patchSection("builtForProgress", { description: v })
            }
            placeholder="Long-form description..."
            textarea
            rows={8}
          />
        </div>
      </ModalShell>

      {/* ================= EXPERTISE MODAL (list only) ================= */}
      <ModalShell
        open={openModal === "expertise"}
        onClose={() => setOpenModal(null)}
        title="Edit Expertise"
        maxWidth="sm:max-w-[880px]"
      >
        <div className="space-y-[14px]">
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

          <div className="flex flex-col gap-[10px] xs:flex-row xs:items-center xs:justify-between">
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

          <div className="space-y-[10px]">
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
        </div>
      </ModalShell>

      {/* ================= CTA BANNER MODAL ================= */}
      <ModalShell
        open={openModal === "cta"}
        onClose={() => setOpenModal(null)}
        title="Edit CTA Banner"
        maxWidth="sm:max-w-[760px]"
      >
        <div className="space-y-[14px]">
          <div className="grid grid-cols-1 gap-[10px] xs:grid-cols-2">
            <FormField
              label="Subtitle"
              value={form.ctaBanner.subtitle}
              onChange={(v) => patchSection("ctaBanner", { subtitle: v })}
              placeholder="Himmat Contracting Company"
            />
            <FormField
              label="Title"
              value={form.ctaBanner.title}
              onChange={(v) => patchSection("ctaBanner", { title: v })}
              placeholder="Delivering Excellence Beyond Every Expectation"
            />
          </div>
          <ImageUploadField
            label="Banner Image"
            value={form.ctaBanner.image}
            altValue={form.ctaBanner.imageAlt}
            onImageChange={(url) => patchSection("ctaBanner", { image: url })}
            onAltChange={(alt) => patchSection("ctaBanner", { imageAlt: alt })}
            placeholderAlt="Construction Site with Cranes"
            previewHeight="h-[160px]"
          />
          <div className="grid grid-cols-1 gap-[10px] xs:grid-cols-2">
            <FormField
              label="Button Text"
              value={form.ctaBanner.buttonText}
              onChange={(v) => patchSection("ctaBanner", { buttonText: v })}
              placeholder="Get In Touch"
            />
            <FormField
              label="Button Link"
              value={form.ctaBanner.buttonLink}
              onChange={(v) => patchSection("ctaBanner", { buttonLink: v })}
              placeholder="/contact"
            />
          </div>
        </div>
      </ModalShell>

      {/* ================= WHY CHOOSE US MODAL (list only) ================= */}
      <ModalShell
        open={openModal === "why"}
        onClose={() => setOpenModal(null)}
        title="Edit Why Choose Us"
        maxWidth="sm:max-w-[880px]"
      >
        <div className="space-y-[14px]">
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
            onChange={(v) => patchSection("whyChooseUs", { description: v })}
            placeholder="We bring together skilled people..."
            textarea
            rows={4}
          />
          <ImageUploadField
            label="Image"
            value={form.whyChooseUs.image}
            altValue={form.whyChooseUs.imageAlt}
            onImageChange={(url) => patchSection("whyChooseUs", { image: url })}
            onAltChange={(alt) =>
              patchSection("whyChooseUs", { imageAlt: alt })
            }
            placeholderAlt="Safety Handshake"
            previewHeight="h-[160px]"
          />

          <div className="flex flex-col gap-[10px] xs:flex-row xs:items-center xs:justify-between">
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

          <div className="space-y-[10px]">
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
        </div>
      </ModalShell>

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
        footerNote={false}
        showDoneButtons={false}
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
            <ImageUploadField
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
        footerNote={false}
        showDoneButtons={false}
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