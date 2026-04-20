import React from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Menu, X, Instagram, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useContent } from "../contexts/ContentContext";

const NAV = [
  { to: "/", label: "Index", code: "00" },
  { to: "/photographie", label: "Photographie", code: "01" },
  { to: "/video", label: "Vidéo", code: "02" },
  { to: "/graphisme", label: "Graphisme", code: "03" },
  { to: "/contact", label: "Contact", code: "04" },
];

const Header = ({ studio }) => {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-[#161616]">
      <div className="max-w-[1600px] mx-auto px-6 md:px-10 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-2 h-2 bg-[#FF680A]" />
          <img src="/logo.png" alt="Studio SKYE" className="h-7 md:h-8 w-auto select-none" draggable={false} style={{filter:"brightness(0) invert(1)"}} />
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `font-mono text-[0.72rem] tracking-[0.22em] uppercase transition-colors ${
                  isActive ? "text-[#FF680A]" : "text-neutral-400 hover:text-white"
                }`
              }
            >
              <span className="text-neutral-600 mr-2">{n.code}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <a
          href={studio?.instagram || "#"}
          target="_blank"
          rel="noreferrer"
          className="hidden md:inline-flex items-center gap-2 text-neutral-400 hover:text-[#FF680A] transition-colors"
          aria-label="Instagram"
        >
          <Instagram size={16} strokeWidth={1.4} />
          <span className="font-mono text-[0.7rem] tracking-[0.2em]">IG</span>
        </a>
        <button aria-label="menu" onClick={() => setOpen((v) => !v)} className="md:hidden text-white p-2">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-[#161616] bg-[#0a0a0a]">
          <div className="px-6 py-6 flex flex-col gap-4">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `font-mono text-sm tracking-[0.22em] uppercase ${
                    isActive ? "text-[#FF680A]" : "text-neutral-300"
                  }`
                }
              >
                <span className="text-neutral-600 mr-2">{n.code}</span>
                {n.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

const Footer = ({ studio }) => {
  return (
    <footer className="border-t border-[#161616] mt-24">
      <div className="max-w-[1600px] mx-auto px-6 md:px-10 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 bg-[#FF680A]" />
            <img src="/logo.png" alt="Studio SKYE" className="h-7 w-auto select-none" draggable={false} style={{filter:"brightness(0) invert(1)"}} />
          </div>
          <p className="text-neutral-400 max-w-md leading-relaxed text-sm">
            {studio?.tagline}. Photographie, vidéo et direction artistique cinématographique.
          </p>
        </div>
        <div>
          <div className="font-mono text-[0.65rem] tracking-[0.28em] text-neutral-500 uppercase mb-4">Contact</div>
          <a href={`mailto:${studio?.email}`} className="block text-neutral-300 hover:text-[#FF680A] transition-colors text-sm">
            {studio?.email}
          </a>
          <span className="block text-neutral-500 text-sm mt-1 font-mono">{studio?.location}</span>
        </div>
        <div>
          <div className="font-mono text-[0.65rem] tracking-[0.28em] text-neutral-500 uppercase mb-4">Suivre</div>
          <a href={studio?.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-neutral-300 hover:text-[#FF680A] transition-colors text-sm">
            Instagram <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
      <div className="border-t border-[#161616]">
        <div className="max-w-[1600px] mx-auto px-6 md:px-10 py-5 flex items-center justify-between flex-wrap gap-3 font-mono text-[0.65rem] tracking-[0.22em] text-neutral-500">
          <span>© {new Date().getFullYear()} STUDIO SKYE · TOUS DROITS RÉSERVÉS</span>
          <div className="flex items-center gap-6">
            <span>V1.0 · FR</span>
            <Link
              to="/backstage/login"
              className="text-neutral-600 hover:text-[#FF680A] transition-colors"
              title="Espace admin"
            >
              <span className="text-neutral-700 mr-2">05</span>BACKSTAGE
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

const Layout = ({ children }) => {
  const { studio } = useContent();
  return (
    <div className="min-h-screen bg-[#0a0a0a] grain">
      <Header studio={studio} />
      <main className="pt-16">{children}</main>
      <Footer studio={studio} />
    </div>
  );
};

export default Layout;
