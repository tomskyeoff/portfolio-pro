import React, { useState } from "react";
import { graphics } from "../mock";
import { X } from "lucide-react";

const Graphism = () => {
  const [open, setOpen] = useState(null);

  return (
    <div className="text-neutral-200">
      {/* HEADER */}
      <section className="px-6 md:px-10 pt-16 pb-10 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-start justify-between font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase mb-10">
            <span>— Graphisme / 03</span>
            <span>{graphics.length} PROJETS</span>
          </div>
          <h1 className="text-white font-light leading-[0.95] tracking-[-0.02em]" style={{fontSize:"clamp(2.5rem, 7vw, 7rem)"}}>
            Graphisme
          </h1>
          <p className="mt-8 max-w-xl text-neutral-400 leading-relaxed">
            Identité, affiches, éditions, pochettes. Typographie rigoureuse et mise en page maîtrisée.
          </p>
        </div>
      </section>

      {/* GRID */}
      <section className="px-6 md:px-10 py-16">
        <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-4 md:gap-6">
          {graphics.map((g, i) => {
            const span =
              i % 5 === 0 ? "col-span-12 md:col-span-7 aspect-[16/10]" :
              i % 5 === 1 ? "col-span-12 md:col-span-5 aspect-[4/5]" :
              i % 5 === 2 ? "col-span-6 md:col-span-4 aspect-[3/4]" :
              i % 5 === 3 ? "col-span-6 md:col-span-4 aspect-[3/4]" :
              "col-span-12 md:col-span-4 aspect-[3/4]";
            return (
              <button
                key={g.id}
                onClick={() => setOpen(g)}
                className={`${span} group relative overflow-hidden border border-[#141414] bg-black`}
              >
                <img src={g.src} alt={g.title} className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-700" loading="lazy" />
                <div className="absolute top-3 left-3 font-mono text-[0.62rem] tracking-[0.22em] text-neutral-300 bg-black/50 backdrop-blur-sm px-2 py-1">
                  {g.id} · {g.type}
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                  <span className="text-white text-sm tracking-wide text-left">{g.title}</span>
                  <span className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-400">{g.year}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* LIGHTBOX */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setOpen(null)}
        >
          <button
            type="button"
            onClick={() => setOpen(null)}
            className="absolute top-6 right-6 text-neutral-300 hover:text-[#FF680A] transition-colors"
            aria-label="fermer"
          >
            <X size={24} strokeWidth={1.4} />
          </button>
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="max-h-[80vh] overflow-hidden border border-[#1f1f1f]">
              <img src={open.src} alt={open.title} className="w-full h-full object-contain bg-black" />
            </div>
            <div className="mt-4 flex items-center justify-between font-mono text-[0.7rem] tracking-[0.22em] text-neutral-400 uppercase">
              <span className="text-white">{open.title}</span>
              <span>{open.type} · {open.year} · {open.id}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Graphism;
