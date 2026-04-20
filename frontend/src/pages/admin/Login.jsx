import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { LogIn, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { toast } from "sonner";

const AdminLogin = () => {
  const { login, isAuthenticated, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  if (loading) return <div style={{background:"#0a0a0a",minHeight:"100vh"}} />;
  if (isAuthenticated) return <Navigate to="/backstage" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setBusy(true);
    try {
      await login(email, password);
      toast.success("Connexion réussie.");
      nav("/backstage");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Échec de la connexion.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] grain flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-2 h-2 bg-[#FF680A]" />
          <img src="/logo.png" alt="Studio SKYE" className="h-8 w-auto select-none" draggable={false} style={{filter:"brightness(0) invert(1)"}} />
        </div>
        <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Backstage / 05</div>
        <h1 className="text-white font-light leading-tight tracking-tight mb-10" style={{fontSize:"clamp(2rem, 4vw, 3rem)"}}>
          Accès <span className="italic font-serif text-[#FF680A]">administrateur</span>
        </h1>
        <form onSubmit={onSubmit} className="border border-[#1f1f1f] p-6 md:p-8 space-y-5">
          <div>
            <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
              className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none transition-colors" />
          </div>
          <div>
            <label className="block font-mono text-[0.62rem] tracking-[0.22em] text-neutral-500 uppercase mb-2">Mot de passe</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
              className="w-full bg-transparent border border-[#1f1f1f] text-white px-4 py-3 focus:border-[#FF680A] outline-none transition-colors" />
          </div>
          <button type="submit" disabled={busy} className="btn-skye primary w-full justify-between">
            {busy ? "Connexion…" : <>Se connecter <LogIn size={14} /></>}
          </button>
          <div className="pt-2 flex items-start gap-2 text-[0.7rem] text-neutral-500 leading-relaxed">
            <AlertCircle size={12} className="mt-[2px] shrink-0" />
            <span>Espace réservé à l'administration du site.</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
