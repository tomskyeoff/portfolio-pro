import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Image, Film, Palette, User, Briefcase, Tag, Lock } from "lucide-react";
import { useContent } from "../../contexts/ContentContext";

const tiles = [
  { to: "/backstage/studio", label: "Textes studio", key: "studio", icon: User, getCount: (c) => c.studio?.name ? 1 : 0 },
  { to: "/backstage/services", label: "Services", key: "services", icon: Briefcase },
  { to: "/backstage/categories", label: "Catégories photo", key: "photoCategories", icon: Tag },
  { to: "/backstage/photos", label: "Photographies", key: "photographs", icon: Image },
  { to: "/backstage/videos", label: "Vidéos", key: "videos", icon: Film },
  { to: "/backstage/graphics", label: "Graphisme", key: "graphics", icon: Palette },
  { to: "/backstage/password", label: "Mot de passe", key: null, icon: Lock },
];

const Dashboard = () => {
  const content = useContent();
  return (
    <div>
      <div className="font-mono text-[0.68rem] tracking-[0.28em] text-[#FF680A] uppercase mb-3">— Backstage / Dashboard</div>
      <h1 className="text-white font-light leading-[1.05] tracking-tight mb-12" style={{fontSize:"clamp(2rem, 4vw, 3.25rem)"}}>
        Studio <span className="italic font-serif text-[#FF680A]">SKYE</span> · administration
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-[#161616] border border-[#161616]">
        {tiles.map((t) => {
          const Ico = t.icon;
          const count = t.getCount ? t.getCount(content) : (t.key ? (content[t.key]?.length ?? 0) : null);
          return (
            <Link key={t.to} to={t.to} className="bg-[#0a0a0a] p-6 md:p-8 min-h-[160px] flex flex-col justify-between group hover:bg-[#0d0d0d] transition-colors">
              <div className="flex items-start justify-between">
                <Ico size={18} strokeWidth={1.4} className="text-neutral-500 group-hover:text-[#FF680A] transition-colors" />
                <ArrowUpRight size={16} className="text-neutral-600 group-hover:text-[#FF680A] transition-colors" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <h3 className="text-white text-lg font-light tracking-wide">{t.label}</h3>
                {count !== null && <span className="font-mono text-[0.7rem] tracking-[0.22em] text-neutral-500">{count}</span>}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
