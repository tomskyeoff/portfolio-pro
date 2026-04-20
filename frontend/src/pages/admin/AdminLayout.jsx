import React from "react";
import { Outlet, NavLink, useNavigate, Link } from "react-router-dom";
import { LayoutDashboard, User, Briefcase, Tag, Image, Film, Palette, Lock, LogOut, ExternalLink } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { toast } from "sonner";

const NAV = [
  { to: "/backstage", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/backstage/studio", label: "Textes studio", icon: User },
  { to: "/backstage/services", label: "Services", icon: Briefcase },
  { to: "/backstage/categories", label: "Catégories photo", icon: Tag },
  { to: "/backstage/photos", label: "Photographies", icon: Image },
  { to: "/backstage/videos", label: "Vidéos", icon: Film },
  { to: "/backstage/graphics", label: "Graphisme", icon: Palette },
  { to: "/backstage/password", label: "Mot de passe", icon: Lock },
];

const AdminLayout = () => {
  const { email, logout } = useAuth();
  const nav = useNavigate();
  const onLogout = () => {
    logout();
    toast.success("Déconnexion réussie.");
    nav("/backstage/login");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] grain flex">
      <aside className="w-64 shrink-0 border-r border-[#161616] flex flex-col bg-[#0a0a0a] sticky top-0 h-screen">
        <div className="p-6 border-b border-[#161616]">
          <Link to="/backstage" className="flex items-center gap-3">
            <div className="w-2 h-2 bg-[#FF680A]" />
            <img src="/logo.png" alt="Studio SKYE" className="h-7 w-auto select-none" draggable={false} style={{filter:"brightness(0) invert(1)"}} />
          </Link>
          <div className="mt-3 font-mono text-[0.62rem] tracking-[0.22em] text-[#FF680A] uppercase">Backstage / 05</div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          {NAV.map((n) => {
            const Ico = n.icon;
            return (
              <NavLink key={n.to} to={n.to} end={n.end} className={({isActive}) => `flex items-center gap-3 px-3 py-2.5 font-mono text-[0.72rem] tracking-[0.12em] uppercase transition-colors ${isActive ? "text-[#FF680A] bg-[#110] border border-[#2a1807]" : "text-neutral-400 hover:text-white border border-transparent hover:border-[#1f1f1f]"}`}>
                <Ico size={14} strokeWidth={1.5} />{n.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="p-4 border-t border-[#161616]">
          <div className="font-mono text-[0.6rem] tracking-[0.2em] text-neutral-500 uppercase mb-1">Connecté</div>
          <div className="text-neutral-200 text-sm truncate">{email}</div>
          <Link to="/" className="mt-4 w-full inline-flex items-center gap-2 text-[0.7rem] font-mono tracking-[0.2em] text-neutral-500 hover:text-[#FF680A] transition-colors uppercase">
            <ExternalLink size={12} /> Voir le site
          </Link>
          <button onClick={onLogout} className="mt-3 w-full inline-flex items-center gap-2 text-[0.7rem] font-mono tracking-[0.2em] text-neutral-500 hover:text-[#FF680A] transition-colors uppercase">
            <LogOut size={12} /> Déconnexion
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 text-neutral-200">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 md:px-10 py-4 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[#161616]">
          <div className="font-mono text-[0.65rem] tracking-[0.22em] text-neutral-500 uppercase">Backstage</div>
          <div className="flex items-center gap-2">
            <Link to="/" className="btn-skye primary inline-flex items-center gap-2">
              <ExternalLink size={14} /> Retour au site
            </Link>
            <button onClick={onLogout} className="btn-skye inline-flex items-center gap-2">
              <LogOut size={14} /> Déconnexion
            </button>
          </div>
        </div>
        <div className="p-6 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
