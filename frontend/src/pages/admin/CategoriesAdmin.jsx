import React, { useState } from "react";
import api from "../../lib/api";
import { useContent } from "../../contexts/ContentContext";
import { Plus, Save, Trash2, Edit3, X } from "lucide-react";
import { toast } from "sonner";

const empty = { name: "", order: 0 };

const CategoriesAdmin = () => {
  const { photoCategories, refresh } = useContent();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const openNew = () => { setEditing("new"); setForm({ ...empty, order: photoCategories.length }); };
  const openEdit = (c) => { setEditing(c.id); setForm({ name: c.name, order: c.order ?? 0 }); };
  const cancel = () => { setEditing(null); setForm(empty); };

  const save = async () => {
    if (!form.name) { toast.error("Nom requis."); return; }
    try {
      if (editing === "new") await api.post("/admin/photo-categories", form);
      else await api.put(`/admin/photo-categories/${editing}`, form);
      await refresh(); cancel(); toast.success("Enregistré.");
    } catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Supprimer la catégorie «${c.name}» ?\nLes photos qui l'utilisent ne seront plus filtrables par cette catégorie.`)) return;
    try { await api.delete(`/admin/photo-categories/${c.id}`); await refresh(); toast.success("Supprimée."); }
    catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
        <div>
          <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Catégories photo</div>
          <h1 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.8rem, 3vw, 2.5rem)"}}>Filtres de la galerie</h1>
        </div>
        <button onClick={openNew} className="btn-skye primary"><Plus size={14} /> Nouvelle catégorie</button>
      </div>

      {editing && (
        <div className="border border-[#1f1f1f] p-6 mb-8 bg-[#0d0d0d] max-w-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">{editing === "new" ? "Nouvelle catégorie" : "Édition"}</div>
            <button onClick={cancel} className="text-neutral-500 hover:text-[#FF680A]"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-3"><label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Nom</label><input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none" /></div>
            <div><label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Ordre</label><input type="number" value={form.order} onChange={(e) => setForm({...form, order: parseInt(e.target.value)||0})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none" /></div>
          </div>
          <div className="flex justify-end mt-4"><button onClick={save} className="btn-skye primary"><Save size={14} /> Enregistrer</button></div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-px bg-[#161616] border border-[#161616] max-w-3xl">
        {photoCategories.map((c) => (
          <div key={c.id} className="bg-[#0a0a0a] p-5 flex items-center justify-between gap-3">
            <div>
              <div className="text-white text-sm tracking-wide">{c.name}</div>
              <div className="font-mono text-[0.6rem] tracking-[0.2em] text-neutral-600 mt-1">ordre {c.order}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(c)} className="p-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-[#FF680A] hover:border-[#FF680A]"><Edit3 size={13} /></button>
              <button onClick={() => remove(c)} className="p-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-red-400 hover:border-red-400"><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoriesAdmin;
