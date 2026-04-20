import React, { useEffect, useState } from "react";
import api from "../../lib/api";
import { useContent } from "../../contexts/ContentContext";
import { Plus, Save, Trash2, Edit3, X } from "lucide-react";
import { toast } from "sonner";

const empty = { code: "", title: "", desc: "", order: 0 };

const ServicesAdmin = () => {
  const { services, refresh } = useContent();
  const [editing, setEditing] = useState(null); // id or 'new'
  const [form, setForm] = useState(empty);

  useEffect(() => { refresh(); }, []); // eslint-disable-line

  const openNew = () => { setEditing("new"); setForm({ ...empty, order: services.length }); };
  const openEdit = (s) => { setEditing(s.id); setForm({ code: s.code, title: s.title, desc: s.desc, order: s.order ?? 0 }); };
  const cancel = () => { setEditing(null); setForm(empty); };

  const save = async () => {
    if (!form.title || !form.desc) { toast.error("Titre et description requis."); return; }
    try {
      if (editing === "new") await api.post("/admin/services", form);
      else await api.put(`/admin/services/${editing}`, form);
      await refresh(); cancel(); toast.success("Service enregistré.");
    } catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  const remove = async (s) => {
    if (!window.confirm(`Supprimer «${s.title}» ?`)) return;
    try { await api.delete(`/admin/services/${s.id}`); await refresh(); toast.success("Supprimé."); }
    catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
        <div>
          <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Services</div>
          <h1 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.8rem, 3vw, 2.5rem)"}}>Disciplines présentées</h1>
        </div>
        <button onClick={openNew} className="btn-skye primary"><Plus size={14} /> Nouveau service</button>
      </div>

      {editing && (
        <div className="border border-[#1f1f1f] p-6 mb-8 bg-[#0d0d0d]">
          <div className="flex items-center justify-between mb-4">
            <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">{editing === "new" ? "Nouveau service" : "Édition"}</div>
            <button onClick={cancel} className="text-neutral-500 hover:text-[#FF680A]"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div><label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Code</label><input value={form.code} onChange={(e) => setForm({...form, code: e.target.value})} placeholder="001" className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none" /></div>
            <div className="md:col-span-2"><label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Titre</label><input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none" /></div>
            <div><label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Ordre</label><input type="number" value={form.order} onChange={(e) => setForm({...form, order: parseInt(e.target.value)||0})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none" /></div>
            <div className="md:col-span-4"><label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Description</label><textarea rows={3} value={form.desc} onChange={(e) => setForm({...form, desc: e.target.value})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none resize-none" /></div>
          </div>
          <div className="flex justify-end mt-4"><button onClick={save} className="btn-skye primary"><Save size={14} /> Enregistrer</button></div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#161616] border border-[#161616]">
        {services.map((s) => (
          <div key={s.id} className="bg-[#0a0a0a] p-6 flex items-start justify-between gap-4 hover:bg-[#0d0d0d]">
            <div className="min-w-0">
              <div className="font-mono text-[0.7rem] tracking-[0.22em] text-neutral-500">{s.code} · ordre {s.order ?? 0}</div>
              <h3 className="text-white text-lg font-light tracking-wide mt-2">{s.title}</h3>
              <p className="text-neutral-500 text-sm leading-relaxed mt-2">{s.desc}</p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <button onClick={() => openEdit(s)} className="p-2 border border-[#1f1f1f] text-neutral-400 hover:text-[#FF680A] hover:border-[#FF680A]"><Edit3 size={14} /></button>
              <button onClick={() => remove(s)} className="p-2 border border-[#1f1f1f] text-neutral-400 hover:text-red-400 hover:border-red-400"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServicesAdmin;
