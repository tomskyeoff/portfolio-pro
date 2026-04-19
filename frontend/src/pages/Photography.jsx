import React, { useState, useMemo } from "react";
import { photographs } from "../mock";

const categories = ["Tout", "Portrait", "Éditorial", "Street", "Architecture", "Reportage"];

const Photography = () => {
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState("Tout");

  const list = useMemo(() => {
    if (filter === "Tout") return photographs;
    return photographs.filter((p) => p.category === filter);
  }, [filter]);

  return (
    <div className="text-neutral-200">
      {/* HEADER */}
      <section className="px-6 md:px-10 pt-16 pb-10 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-start justify-between font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase mb-10">
            <span>— Photographie / 01</span>
            <span>{list.length} / {photographs.length} CLICHÉS</span>
          </div>
          <h1 className="text-white font-light leading-[0.95] tracking-[-0.02em]" style={{fontSize:"clamp(2.5rem, 7vw, 7rem)"}}>
            Photographie
          </h1>
          <p className="mt-8 max-w-xl text-neutral-400 leading-relaxed">
            Sélection de travaux en lumière directionnelle, portraits cinématographiques et scènes nocturnes. Survolez une image pour révéler ses données.
          </p>
          {/* filters */}
          <div className="mt-12 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`px-4 py-2 border font-mono text-[0.7rem] tracking-[0.2em] uppercase transition-colors ${
                  filter === c
                    ? "border-[#FF680A] text-[#FF680A]"
                    : "border-[#1f1f1f] text-neutral-400 hover:text-white hover:border-[#2a2a2a]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="px-6 md:px-10 py-16">
        <div className="max-w-[1600px] mx-auto">
          <div className={`gallery ${active ? "is-hovering" : ""} grid grid-cols-12 gap-4 md:gap-6 relative`}>
            <div className="overlay" />
            {list.map((p, i) => {
              const isActive = active?.id === p.id;
              // varied grid layout
              const span =
                i % 7 === 0 ? "col-span-12 md:col-span-7 aspect-[16/10]" :
                i % 7 === 1 ? "col-span-12 md:col-span-5 aspect-[4/5]" :
                i % 7 === 2 ? "col-span-6 md:col-span-4 aspect-[4/5]" :
                i % 7 === 3 ? "col-span-6 md:col-span-4 aspect-[4/5]" :
                i % 7 === 4 ? "col-span-12 md:col-span-4 aspect-[4/5]" :
                i % 7 === 5 ? "col-span-6 md:col-span-6 aspect-[16/10]" :
                "col-span-6 md:col-span-6 aspect-[16/10]";
              return (
                <div
                  key={p.id}
                  className={`item ${isActive ? "is-active" : ""} ${span} group relative overflow-hidden border border-[#141414] bg-black cursor-pointer`}
                  onMouseEnter={() => setActive(p)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(p)}
                  onBlur={() => setActive(null)}
                  tabIndex={0}
                >
                  <img src={p.src} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
                  {/* id badge always visible */}
                  <div className="absolute top-3 left-3 font-mono text-[0.62rem] tracking-[0.22em] text-neutral-300 bg-black/50 backdrop-blur-sm px-2 py-1">
                    {p.id}
                  </div>
                  {/* Metadata panel on active */}
                  <div className={`absolute inset-x-0 bottom-0 p-5 md:p-6 transition-opacity duration-500 ${isActive ? "opacity-100" : "opacity-0"}`}>
                    <div className="bg-[#0a0a0a]/85 backdrop-blur-sm border border-[#1f1f1f] p-4 md:p-5">
                      <div className="flex items-start justify-between mb-4 gap-4">
                        <div>
                          <div className="font-mono text-[0.6rem] tracking-[0.22em] text-neutral-600 uppercase mb-1">Projet</div>
                          <h3 className="text-white text-base md:text-lg font-light tracking-wide">{p.project}</h3>
                        </div>
                        <span className="font-mono text-[0.65rem] tracking-[0.22em] text-[#FF680A] whitespace-nowrap">{p.category}</span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-[0.62rem] tracking-[0.18em] uppercase">
                        <div>
                          <div className="text-neutral-600">Appareil</div>
                          <div className="text-neutral-100 mt-1 normal-case tracking-normal">{p.appareil}</div>
                        </div>
                        <div>
                          <div className="text-neutral-600">Objectif</div>
                          <div className="text-neutral-100 mt-1 normal-case tracking-normal">{p.objectif}</div>
                        </div>
                        <div>
                          <div className="text-neutral-600">ISO</div>
                          <div className="text-neutral-100 mt-1">{p.iso}</div>
                        </div>
                        <div>
                          <div className="text-neutral-600">LUT</div>
                          <div className="text-neutral-100 mt-1 normal-case tracking-normal">{p.lut}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Photography;
