import React, { useEffect, useState } from "react";
import api from "../../lib/api";
import { useContent } from "../../contexts/ContentContext";
import ImageUpload from "../../components/admin/ImageUpload";
import { Save } from "lucide-react";
import { toast } from "sonner";

const fields = [
  { name: "name", label: "Nom du studio" },
  { name: "tagline", label: "Accroche (tagline)" },
  { name: "subtitle", label: "Sous-titre" },
  { name: "location", label: "Localisation" },
  { name: "email", label: "Email" },
  { name: "instagram", label: "URL Instagram" },
  { name: "founded", label: "Année de fondation" },
];

const StudioAdmin = () => {
  const { studio, refresh } = useContent();
  const [form, setForm] = useState(studio);
  const [busy, setBusy] = useState(false);

  useEffect(() => { setForm(studio); }, [studio]);

  const change = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put("/admin/studio", form);
      await refresh();
      toast.success("Textes studio mis à jour.");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Échec de la sauvegarde.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Textes studio</div>
      <h1 className="text-white font-light leading-tight tracking-tight mb-10" style={{fontSize:"clamp(1.8rem, 3vw, 2.5rem)"}}>Informations générales</h1>
      <form onSubmit={save} className="border border-[#1f1f1f] p-6 md:p-8 space-y-5 max-w-3xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {fields.map((f) => (
            <div key={f.name}>
              <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">{f.label}</label>
              <input value={form[f.name] || ""} onChange={(e) => change(f.name, e.target.value)}
                className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none transition-colors" />
            </div>
          ))}
        </div>
        <div>
          <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">À propos (texte de présentation)</label>
          <textarea rows={6} value={form.about || ""} onChange={(e) => change("about", e.target.value)}
            className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none transition-colors resize-none" />
        </div>
        <ImageUpload value={form.heroImage} onChange={(v) => change("heroImage", v)} label="Image d'ambiance (section à propos)" />
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={busy} className="btn-skye primary">
            {busy ? "Enregistrement…" : <>Enregistrer <Save size={14} /></>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudioAdmin;
