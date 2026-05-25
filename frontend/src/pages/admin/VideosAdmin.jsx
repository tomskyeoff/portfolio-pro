import React, { useState } from "react";
import api from "../../lib/api";
import { useContent } from "../../contexts/ContentContext";
import ImageUpload from "../../components/admin/ImageUpload";
import { Plus, Save, Trash2, Edit3, X, Youtube, Instagram } from "lucide-react";
import { toast } from "sonner";

const empty = { title: "", platform: "YOUTUBE", embed: "", duration: "", year: "", client: "", thumbnail: "", order: 0 };

const VideosAdmin = () => {
  const { videos, refresh } = useContent();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const openNew = () => { setEditing("new"); setForm({ ...empty, order: videos.length }); };
  const openEdit = (v) => { setEditing(v.id); setForm({ ...empty, ...v }); };
  const cancel = () => { setEditing(null); setForm(empty); };

  const save = async () => {
    if (!form.title || !form.embed) { toast.error("Titre et URL embed requis."); return; }
    try {
      if (editing === "new") await api.post("/admin/videos", form);
      else await api.put(`/admin/videos/${editing}`, form);
      await refresh(); cancel(); toast.success("Vidéo enregistrée.");
    } catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  const remove = async (v) => {
    if (!window.confirm(`Supprimer «${v.title}» ?`)) return;
    try { await api.delete(`/admin/videos/${v.id}`); await refresh(); toast.success("Supprimée."); }
    catch (err) { toast.error(err?.response?.data?.detail || "Erreur."); }
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
        <div>
          <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Vidéos</div>
          <h1 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.8rem, 3vw, 2.5rem)"}}>Vidéo & Reels</h1>
        </div>
        <button onClick={openNew} className="btn-skye primary"><Plus size={14} /> Nouvelle vidéo</button>
      </div>

      {editing && (
        <div className="border border-[#1f1f1f] p-6 mb-8 bg-[#0d0d0d]">
          <div className="flex items-center justify-between mb-4">
            <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">{editing === "new" ? "Nouvelle vidéo" : "Édition"}</div>
            <button onClick={cancel} className="text-neutral-500 hover:text-[#FF680A]"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input label="Titre" value={form.title} onChange={(v) => setForm({...form, title: v})} />
            <div>
              <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Plateforme</label>
              <select value={form.platform} onChange={(e) => setForm({...form, platform: e.target.value})} className="w-full bg-transparent border border-[#1f1f1f] text-white px-3 py-2 focus:border-[#FF680A] outline-none">
                <option value="YOUTUBE" className="bg-[#0a0a0a]">YouTube</option>
                <option value="INSTAGRAM" className="bg-[#0a0a0a]">Instagram</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Input label="URL de la vidéo" value={form.embed} onChange={(v) => setForm({...form, embed: v})} />
              <div className="mt-2 font-mono text-[0.6rem] tracking-[0.1em] text-neutral-600 leading-relaxed">
                <strong className="text-neutral-400">YouTube</strong> : tout format accepté — coller l'URL classique (youtube.com/watch?v=...), courte (youtu.be/...) ou embed (youtube.com/embed/...)<br />
                <strong className="text-neutral-400">Instagram</strong> : coller le lien du reel (https://www.instagram.com/reel/ID/). Instagram bloque l'intégration dans le site, le reel s'ouvrira dans un nouvel onglet au clic.
              </div>
            </div>
            <Input label="Durée (ex: 01:42)" value={form.duration} onChange={(v) => setForm({...form, duration: v})} />
            <Input label="Année" value={form.year} onChange={(v) => setForm({...form, year: v})} />
            <Input label="Client" value={form.client} onChange={(v) => setForm({...form, client: v})} />
            <Input label="Ordre" type="number" value={form.order} onChange={(v) => setForm({...form, order: parseInt(v)||0})} />
            <div className="md:col-span-2">
              <ImageUpload value={form.thumbnail} onChange={(v) => setForm({...form, thumbnail: v})} label="Miniature personnalisée (optionnel)" hint={form.platform === "INSTAGRAM" ? "Recommandé pour Instagram : faites une capture d'écran du reel et uploadez-la ici" : "Optionnel · Si vide, la miniature YouTube auto sera utilisée"} />
            </div>
          </div>
          <div className="flex justify-end mt-6"><button onClick={save} className="btn-skye primary"><Save size={14} /> Enregistrer</button></div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map((v) => (
          <div key={v.id} className="border border-[#1f1f1f] bg-[#0a0a0a] p-5">
            <div className="flex items-center justify-between font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-3">
              <span className="inline-flex items-center gap-2">
                {v.platform === "YOUTUBE" ? <Youtube size={12} /> : <Instagram size={12} />} {v.platform}
              </span>
              <span className="text-[#FF680A]">{v.code}</span>
            </div>
            <h3 className="text-white text-base font-light">{v.title}</h3>
            <div className="text-neutral-500 text-xs mt-1">{v.client} · {v.year} · {v.duration}</div>
            <div className="text-neutral-600 text-[0.7rem] mt-2 truncate">{v.embed}</div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => openEdit(v)} className="flex-1 px-2 py-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-[#FF680A] hover:border-[#FF680A] text-[0.65rem] font-mono tracking-[0.15em] uppercase inline-flex items-center gap-2"><Edit3 size={12} /> Éditer</button>
              <button onClick={() => remove(v)} className="px-2 py-1.5 border border-[#1f1f1f] text-neutral-400 hover:text-red-400 hover:border-red-400"><Trash2 size={12} /></button>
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

export default VideosAdmin;
