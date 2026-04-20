import React, { useState } from "react";
import api, { absUrl } from "../../lib/api";
import { useContent } from "../../contexts/ContentContext";
import ImageUpload from "../../components/admin/ImageUpload";
import { Plus, Save, Trash2, Edit3, X } from "lucide-react";
import { toast } from "sonner";

const empty = { title: "", src: "", type: "", year: "", client: "", date: "", software: "", theme: "", description: "", order: 0 };

const GraphicsAdmin = () => {
  const { graphics, refresh } = useContent();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const openNew = () => { setEditing("new"); setForm({ ...empty, order: graphics.length }); };
  const openEdit = (g) => { setEditing(g.id); setForm({ ...empty, ...g }); };
  const cancel = () => { setEditing(null); setForm(empty); };

  const save = async () => {
    if (!form.title || !form.src) { toast.error("Titre et image requis."); return; }
    try {
      if (editing === "new") await api.post("/admin/graphics", form);
      else await api.put(`/admin/graphics/${editing}`, form);
      await refresh(); cancel(); toast.success("Projet enregistré.");
    } catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  const remove = async (g) => {
    if (!window.confirm(`Supprimer «${g.title}» ?`)) return;
    try { await api.delete(`/admin/graphics/${g.id}`); await refresh(); toast.success("Supprimé."); }
    catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
        <div>
          <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Graphisme</div>
          <h1 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.8rem, 3vw, 2.5rem)"}}>Projets graphiques</h1>
        </div>
        <button onClick={openNew} className="btn-skye primary"><Plus size={14} /> Nouveau projet</button>
      </div>

      {editing && (
        <div className="border border-[#1f1f1f] p-6 mb-8 bg-[#0d0d0d]">
          <div className="flex items-center justify-between mb-4">
            <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">{editing === "new" ? "Nouveau projet" : "Édition"}</div>
            <button onClick={cancel} className="text-neutral-500 hover:text-[#FF680A]"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2"><ImageUpload value={form.src} onChange={(v) => setForm({...form, src: v})} label="Visuel du projet" hint="Formats: JPG, PNG, WEBP · Max 10 Mo" /></div>
            <Input label="Titre" value={form.title} onChange={(v) => setForm({...form, title: v})} />
            <Input label="Type (Affiches, Identité, Édition…)" value={form.type} onChange={(v) => setForm({...form, type: v})} />
            <Input label="Client" value={form.client} onChange={(v) => setForm({...form, client: v})} />
            <Input label="Date (ex: 2025.03)" value={form.date} onChange={(v) => setForm({...form, date: v})} />
            <Input label="Année" value={form.year} onChange={(v) => setForm({...form, year: v})} />
            <Input label="Logiciel(s) utilisé(s)" value={form.software} onChange={(v) => setForm({...form, software: v})} />
            <Input label="Thème" value={form.theme} onChange={(v) => setForm({...form, theme: v})} />
            <Input label="Ordre" type="number" value={form.order} onChange={(v) => setForm({...form, order: parseInt(v)||0})} />
            <div className="md:col-span-2">
              <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Texte de présentation</label>
              <textarea rows={6} value={form.description || ""} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none resize-none" />
            </div>
          </div>
          <div className="flex justify-end mt-6"><button onClick={save} className="btn-skye primary"><Save size={14} /> Enregistrer</button></div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {graphics.map((g) => (
          <div key={g.id} className="border border-[#1f1f1f] bg-[#0a0a0a]">
            <div className="aspect-[4/3] overflow-hidden bg-black">
              <img src={absUrl(g.src)} alt={g.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <div className="font-mono text-[0.62rem] tracking-[0.22em] text-[#FF680A]">{g.code} · {g.type}</div>
              <h3 className="text-white text-base font-light mt-1">{g.title}</h3>
              <div className="text-neutral-500 text-xs mt-1 truncate">{g.client} · {g.year}</div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(g)} className="flex-1 px-2 py-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-[#FF680A] hover:border-[#FF680A] text-[0.65rem] font-mono tracking-[0.15em] uppercase inline-flex items-center justify-center gap-2"><Edit3 size={12} /> Éditer</button>
                <button onClick={() => remove(g)} className="px-2 py-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-red-400 hover:border-red-400"><Trash2 size={12} /></button>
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

export default GraphicsAdmin;
