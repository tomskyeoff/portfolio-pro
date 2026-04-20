import React, { useState } from "react";
import api, { absUrl } from "../../lib/api";
import { useContent } from "../../contexts/ContentContext";
import ImageUpload from "../../components/admin/ImageUpload";
import { Plus, Save, Trash2, Edit3, X } from "lucide-react";
import { toast } from "sonner";

const empty = { title: "", src: "", category: "", project: "", appareil: "", objectif: "", iso: "", lut: "", order: 0 };

const PhotosAdmin = () => {
  const { photographs, photoCategories, refresh } = useContent();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const openNew = () => { setEditing("new"); setForm({ ...empty, order: photographs.length, category: photoCategories[0]?.name || "" }); };
  const openEdit = (p) => { setEditing(p.id); setForm({ ...empty, ...p }); };
  const cancel = () => { setEditing(null); setForm(empty); };

  const save = async () => {
    if (!form.title || !form.src || !form.category) { toast.error("Titre, image et catégorie requis."); return; }
    try {
      if (editing === "new") await api.post("/admin/photographs", form);
      else await api.put(`/admin/photographs/${editing}`, form);
      await refresh(); cancel(); toast.success("Photo enregistrée.");
    } catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  const remove = async (p) => {
    if (!window.confirm(`Supprimer «${p.title}» ?`)) return;
    try { await api.delete(`/admin/photographs/${p.id}`); await refresh(); toast.success("Supprimée."); }
    catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
        <div>
          <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Photographies</div>
          <h1 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.8rem, 3vw, 2.5rem)"}}>Galerie photo</h1>
          <div className="mt-2 font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase">{photographs.length} clichés</div>
        </div>
        <button onClick={openNew} className="btn-skye primary"><Plus size={14} /> Nouvelle photo</button>
      </div>

      {editing && (
        <div className="border border-[#1f1f1f] p-6 mb-8 bg-[#0d0d0d]">
          <div className="flex items-center justify-between mb-4">
            <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">{editing === "new" ? "Nouvelle photo" : "Édition"}</div>
            <button onClick={cancel} className="text-neutral-500 hover:text-[#FF680A]"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2"><ImageUpload value={form.src} onChange={(v) => setForm({...form, src: v})} label="Image" hint="Formats: JPG, PNG, WEBP · Max 10 Mo" /></div>
            <Input label="Titre" value={form.title} onChange={(v) => setForm({...form, title: v})} />
            <div>
              <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Catégorie</label>
              <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none">
                <option value="" className="bg-[#0a0a0a]">—</option>
                {photoCategories.map((c) => <option key={c.id} value={c.name} className="bg-[#0a0a0a]">{c.name}</option>)}
              </select>
            </div>
            <Input label="Projet" value={form.project} onChange={(v) => setForm({...form, project: v})} />
            <Input label="Ordre" type="number" value={form.order} onChange={(v) => setForm({...form, order: parseInt(v)||0})} />
            <Input label="Appareil" value={form.appareil} onChange={(v) => setForm({...form, appareil: v})} />
            <Input label="Objectif" value={form.objectif} onChange={(v) => setForm({...form, objectif: v})} />
            <Input label="ISO" value={form.iso} onChange={(v) => setForm({...form, iso: v})} />
            <Input label="LUT" value={form.lut} onChange={(v) => setForm({...form, lut: v})} />
          </div>
          <div className="flex justify-end mt-6"><button onClick={save} className="btn-skye primary"><Save size={14} /> Enregistrer</button></div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {photographs.map((p) => (
          <div key={p.id} className="border border-[#1f1f1f] bg-[#0a0a0a] group">
            <div className="aspect-[4/5] overflow-hidden bg-black">
              <img src={absUrl(p.src)} alt={p.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-3">
              <div className="font-mono text-[0.6rem] tracking-[0.2em] text-[#FF680A]">{p.code} · {p.category}</div>
              <h3 className="text-white text-sm mt-1 truncate">{p.title}</h3>
              <div className="text-neutral-500 text-xs mt-1 truncate">{p.project}</div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(p)} className="flex-1 px-2 py-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-[#FF680A] hover:border-[#FF680A] text-[0.65rem] font-mono tracking-[0.15em] uppercase">Éditer</button>
                <button onClick={() => remove(p)} className="px-2 py-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-red-400 hover:border-red-400"><Trash2 size={12} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Input = ({ label, value, onChange, type = "text" }) => (
  <div>
    <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">{label}</label>
    <input type={type} value={value || ""} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none" />
  </div>
);

export default PhotosAdmin;
