import React, { useState } from "react";
import api from "../../lib/api";
import { Save, Lock } from "lucide-react";
import { toast } from "sonner";

const PasswordAdmin = () => {
  const [cur, setCur] = useState("");
  const [nw, setNw] = useState("");
  const [cf, setCf] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (nw.length < 8) { toast.error("8 caractères minimum."); return; }
    if (nw !== cf) { toast.error("Les mots de passe ne correspondent pas."); return; }
    setBusy(true);
    try {
      await api.post("/admin/change-password", { currentPassword: cur, newPassword: nw });
      setCur(""); setNw(""); setCf("");
      toast.success("Mot de passe mis à jour.");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Erreur.");
    } finally { setBusy(false); }
  };

  return (
    <div className="max-w-xl">
      <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Sécurité</div>
      <h1 className="text-white font-light tracking-tight mb-10" style={{fontSize:"clamp(1.8rem, 3vw, 2.5rem)"}}>Changer le mot de passe</h1>
      <form onSubmit={onSubmit} className="border border-[#1f1f1f] p-6 md:p-8 space-y-5">
        <Field label="Mot de passe actuel" type="password" value={cur} onChange={setCur} />
        <Field label="Nouveau mot de passe (min. 8 caractères)" type="password" value={nw} onChange={setNw} />
        <Field label="Confirmer le nouveau mot de passe" type="password" value={cf} onChange={setCf} />
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={busy} className="btn-skye primary">
            {busy ? "Mise à jour…" : <><Lock size={14} /> Mettre à jour</>}
          </button>
        </div>
      </form>
    </div>
  );
};

const Field = ({ label, value, onChange, type }) => (
  <div>
    <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">{label}</label>
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none" autoComplete="off" />
  </div>
);

export default PasswordAdmin;
