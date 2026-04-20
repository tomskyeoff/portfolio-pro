import React, { useState } from "react";
import { Upload, Loader2, X } from "lucide-react";
import api, { absUrl } from "../../lib/api";
import { toast } from "sonner";

const ImageUpload = ({ value, onChange, label = "Image", hint }) => {
  const [busy, setBusy] = useState(false);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Fichier trop volumineux (max 10 Mo).");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/admin/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(data.url);
      toast.success("Image envoyée.");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Échec de l'upload.");
    } finally {
      setBusy(false);
    }
    e.target.value = "";
  };

  return (
    <div>
      <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">{label}</label>
      {value ? (
        <div className="relative border border-[#1f1f1f] bg-black">
          <img src={absUrl(value)} alt="aperçu" className="w-full max-h-64 object-contain" />
          <button type="button" onClick={() => onChange("")} className="absolute top-2 right-2 p-1.5 bg-black/70 border border-[#1f1f1f] text-neutral-300 hover:text-[#FF680A]" aria-label="retirer">
            <X size={14} />
          </button>
        </div>
      ) : null}
      <div className="mt-3 flex items-center gap-3 flex-wrap">
        <label className={`btn-skye cursor-pointer ${busy ? "opacity-60" : ""}`}>
          {busy ? <><Loader2 size={14} className="animate-spin" /> Upload…</> : <><Upload size={14} /> Choisir un fichier</>}
          <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={busy} />
        </label>
        <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="ou coller une URL"
          className="flex-1 min-w-[200px] bg-transparent border border-[#1f1f1f] text-white px-3 py-2 text-sm focus:border-[#FF680A] outline-none" />
      </div>
      {hint && <div className="mt-2 font-mono text-[0.6rem] tracking-[0.1em] text-neutral-600">{hint}</div>}
    </div>
  );
};

export default ImageUpload;
