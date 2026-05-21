import React, { useState } from "react";
import axios from "axios";
import { useContent } from "../contexts/ContentContext";
import { ArrowUpRight, Instagram, Mail, MapPin, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const initial = { name: "", email: "", subject: "", message: "", projectType: "Photographie" };

const Contact = () => {
  const { studio } = useContent();
  const [form, setForm] = useState(initial);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Veuillez remplir les champs requis.");
      return;
    }
    if (form.message.trim().length < 10) {
      toast.error("Votre message doit contenir au moins 10 caractères.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/contact`, form, {
        headers: { "Content-Type": "application/json" },
      });
      toast.success(data.message || "Message envoyé.");
      setSent(true);
      setForm(initial);
      setTimeout(() => setSent(false), 5000);
    } catch (err) {
      const detail =
        err?.response?.data?.detail ||
        "Une erreur est survenue. Merci de réessayer ou d'écrire à lestudioskye@gmail.com.";
      toast.error(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-neutral-200">
      {/* HEADER */}
      <section className="px-6 md:px-10 pt-16 pb-10 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-start justify-between font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase mb-10">
            <span>— Contact / 04</span>
            <span>{studio.location}</span>
          </div>
          <h1 className="text-white font-light leading-[0.95] tracking-[-0.02em]" style={{fontSize:"clamp(2.5rem, 7vw, 7rem)"}}>
            Parlons de <span className="italic font-serif text-[#FF680A]">votre projet.</span>
          </h1>
          <p className="mt-8 max-w-xl text-neutral-400 leading-relaxed">
            Décrivez votre intention, le contexte et les formats attendus. Nous revenons vers vous sous 48h.
          </p>
        </div>
      </section>

      {/* BODY */}
      <section className="px-6 md:px-10 py-16">
        <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-10">
          {/* Info */}
          <div className="col-span-12 md:col-span-4 space-y-6">
            <div className="panel">
              <div className="row"><span className="k">EMAIL</span><span className="v">{studio.email}</span></div>
              <div className="row"><span className="k">BASE</span><span className="v">FRANCE</span></div>
              <div className="row"><span className="k">RÉPONSE</span><span className="v">48H</span></div>
              <div className="row"><span className="k">STATUS</span><span className="v text-[#FF680A]">OPEN · 2025</span></div>
            </div>

            <a href={`mailto:${studio.email}`} className="flex items-center justify-between border border-[#1f1f1f] p-5 hover:border-[#FF680A] transition-colors group">
              <div className="flex items-center gap-4">
                <Mail size={18} className="text-[#FF680A]" strokeWidth={1.4} />
                <div>
                  <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">Email direct</div>
                  <div className="text-white text-sm mt-1">{studio.email}</div>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-neutral-500 group-hover:text-[#FF680A]" />
            </a>

            <a href={studio.instagram} target="_blank" rel="noreferrer" className="flex items-center justify-between border border-[#1f1f1f] p-5 hover:border-[#FF680A] transition-colors group">
              <div className="flex items-center gap-4">
                <Instagram size={18} className="text-[#FF680A]" strokeWidth={1.4} />
                <div>
                  <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">Instagram</div>
                  <div className="text-white text-sm mt-1">@le_studio_skye</div>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-neutral-500 group-hover:text-[#FF680A]" />
            </a>

            <div className="flex items-center gap-4 border border-[#1f1f1f] p-5">
              <MapPin size={18} className="text-[#FF680A]" strokeWidth={1.4} />
              <div>
                <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">Localisation</div>
                <div className="text-white text-sm mt-1">{studio.location}</div>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="col-span-12 md:col-span-8 border border-[#1f1f1f] p-6 md:p-10">
            <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-8 flex items-center justify-between">
              <span>Formulaire / 001</span>
              <span>ÉTAPE — 1/1</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Nom complet *" name="name" value={form.name} onChange={onChange} placeholder="Jean Dupont" />
              <Field label="Email *" name="email" type="email" value={form.email} onChange={onChange} placeholder="vous@exemple.com" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Type de projet</label>
                <select
                  name="projectType"
                  value={form.projectType}
                  onChange={onChange}
                  className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none transition-colors"
                >
                  {["Photographie", "Vidéo", "Graphisme", "Direction artistique", "Autre"].map((o) => (
                    <option key={o} value={o} className="bg-[#0a0a0a]">{o}</option>
                  ))}
                </select>
              </div>
              <Field label="Sujet" name="subject" value={form.subject} onChange={onChange} placeholder="Campagne Été 25 — Shooting" />
            </div>

            <div className="mt-6">
              <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Message *</label>
              <textarea
                name="message"
                rows={7}
                value={form.message}
                onChange={onChange}
                placeholder="Décrivez le contexte, le livrable attendu, la date souhaitée…"
                className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none transition-colors resize-none"
              />
            </div>

            <div className="mt-8 flex items-center justify-between flex-wrap gap-4">
              <span className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase">
                * champs requis
              </span>
              <button type="submit" disabled={loading} className="btn-skye primary">
                {sent ? (<><CheckCircle2 size={14} /> Message envoyé</>) : loading ? ("Envoi…") : (<>Envoyer le message <Send size={14} /></>)}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

const Field = ({ label, name, value, onChange, type = "text", placeholder }) => (
  <div>
    <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none transition-colors placeholder:text-neutral-700"
    />
  </div>
);

export default Contact;
