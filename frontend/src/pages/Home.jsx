import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { studio, heroImages, services, photographs } from "../mock";

const Home = () => {
  return (
    <div className="text-neutral-200">
      {/* HERO */}
      <section className="relative min-h-[92vh] flex flex-col justify-between px-6 md:px-10 pt-12 pb-10 border-b border-[#161616]">
        {/* top-line data */}
        <div className="flex items-start justify-between font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase">
          <div className="flex gap-8">
            <span>— Index / 00</span>
            <span className="hidden md:inline">Dir. Artistique</span>
          </div>
          <div className="text-right">
            <div>{studio.location}</div>
            <div className="text-neutral-600">FND {studio.founded}</div>
          </div>
        </div>

        {/* headline */}
        <div className="max-w-[1600px] mx-auto w-full grid grid-cols-12 gap-6 items-end mt-20 md:mt-28">
          <div className="col-span-12 lg:col-span-8 fade-up">
            <div className="sec-label mb-8">Studio de création visuelle</div>
            <h1 className="text-white leading-[0.95] tracking-[-0.02em] font-light" style={{fontSize:"clamp(3rem, 9vw, 9rem)"}}>
              Studio<br/>
              <span className="italic font-serif text-[#FF680A]">SKYE</span>
            </h1>
            <p className="mt-10 max-w-xl text-neutral-400 text-base md:text-lg leading-relaxed">
              Nous composons des images cinématographiques. Lumière directionnelle, silence, contraste — une approche maîtrisée de la photographie, de la vidéo et du graphisme.
            </p>
          </div>
          <div className="col-span-12 lg:col-span-4 space-y-4 fade-up" style={{animationDelay:"120ms"}}>
            <div className="panel">
              <div className="row"><span className="k">STATUS</span><span className="v">OPEN · 2025</span></div>
              <div className="row"><span className="k">FOCUS</span><span className="v">FILM / PHOTO / BRAND</span></div>
              <div className="row"><span className="k">BASE</span><span className="v">FRANCE</span></div>
              <div className="row"><span className="k">LANG</span><span className="v">FR / EN</span></div>
            </div>
            <Link to="/contact" className="btn-skye primary w-full justify-between">
              Initier un projet <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* bottom scroll indicator */}
        <div className="mt-16 flex items-center justify-between font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase">
          <div className="flex items-center gap-3">
            <ArrowDown size={14} className="text-[#FF680A]" />
            <span>Dérouler</span>
          </div>
          <div className="flex gap-6">
            <span>01 · PHOTO</span>
            <span>02 · VIDÉO</span>
            <span>03 · GRAPHIC</span>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="border-b border-[#161616] py-6 overflow-hidden">
        <div className="marquee-track flex whitespace-nowrap gap-16 font-mono text-[0.8rem] tracking-[0.3em] text-neutral-500 uppercase">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-16">
              <span>Direction artistique</span><span className="text-[#FF680A]">·</span>
              <span>Photographie cinématographique</span><span className="text-[#FF680A]">·</span>
              <span>Réalisation vidéo</span><span className="text-[#FF680A]">·</span>
              <span>Identité visuelle</span><span className="text-[#FF680A]">·</span>
              <span>Édition</span><span className="text-[#FF680A]">·</span>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT with image */}
      <section className="px-6 md:px-10 py-28 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-4">
            <div className="sec-label mb-6">A propos / 01</div>
            <h2 className="text-white font-light leading-tight tracking-tight" style={{fontSize:"clamp(1.75rem, 3vw, 2.75rem)"}}>
              Une écriture visuelle sobre, maîtrisée, intentionnelle.
            </h2>
          </div>
          <div className="col-span-12 md:col-span-5 md:col-start-6">
            <p className="text-neutral-400 leading-relaxed">{studio.about}</p>
            <div className="mt-10 panel">
              <div className="row"><span className="k">DÉMARCHE</span><span className="v">Minimale · Contrastée</span></div>
              <div className="row"><span className="k">PALETTE</span><span className="v">Noir / Ambre</span></div>
              <div className="row"><span className="k">FORMATS</span><span className="v">16:9 · 4:5 · 2.39:1</span></div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-3">
            <div className="aspect-[3/4] bg-black overflow-hidden border border-[#1a1a1a]">
              <img src={heroImages[1]} alt="studio" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity duration-700" />
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="px-6 md:px-10 py-28 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-end justify-between mb-16">
            <div>
              <div className="sec-label mb-6">Services / 02</div>
              <h2 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.75rem, 3vw, 2.75rem)"}}>
                Quatre disciplines, une même exigence.
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#161616] border border-[#161616]">
            {services.map((s) => (
              <div key={s.code} className="bg-[#0a0a0a] p-8 md:p-10 min-h-[280px] flex flex-col justify-between group hover:bg-[#0d0d0d] transition-colors">
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[0.7rem] tracking-[0.22em] text-neutral-500">{s.code}</span>
                  <ArrowUpRight size={16} className="text-neutral-600 group-hover:text-[#FF680A] transition-colors" />
                </div>
                <div>
                  <h3 className="text-white text-xl font-light tracking-wider mb-3">{s.title}</h3>
                  <p className="text-neutral-500 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SELECTED WORK preview */}
      <section className="px-6 md:px-10 py-28 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <div className="sec-label mb-6">Travaux sélectionnés / 03</div>
              <h2 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.75rem, 3vw, 2.75rem)"}}>
                Extraits récents.
              </h2>
            </div>
            <Link to="/photographie" className="hidden md:inline-flex btn-skye">
              Voir tout <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-12 gap-6">
            {photographs.slice(0, 4).map((p, i) => (
              <Link
                key={p.id}
                to="/photographie"
                className={`group relative overflow-hidden border border-[#161616] bg-black ${
                  i === 0 ? "col-span-12 md:col-span-8 aspect-[16/10]" :
                  i === 1 ? "col-span-12 md:col-span-4 aspect-[4/5]" :
                  i === 2 ? "col-span-6 md:col-span-5 aspect-[4/5]" :
                  "col-span-6 md:col-span-7 aspect-[16/10]"
                }`}
              >
                <img src={p.src} alt={p.title} className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-700" />
                <div className="absolute top-4 left-4 font-mono text-[0.65rem] tracking-[0.22em] text-neutral-300 bg-black/50 backdrop-blur-sm px-2 py-1">
                  {p.id} · {p.category}
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <span className="text-white text-sm tracking-wide">{p.title}</span>
                  <span className="font-mono text-[0.65rem] tracking-[0.22em] text-neutral-400">{p.category}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 md:px-10 py-28">
        <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-8 items-end">
          <div className="col-span-12 md:col-span-8">
            <div className="sec-label mb-6">Collaborer / 04</div>
            <h2 className="text-white font-light leading-[1.05] tracking-tight" style={{fontSize:"clamp(2.25rem, 6vw, 5.5rem)"}}>
              Un projet,<br/>
              <span className="italic font-serif text-[#FF680A]">une intention.</span>
            </h2>
          </div>
          <div className="col-span-12 md:col-span-4 flex flex-col gap-3">
            <Link to="/contact" className="btn-skye primary justify-between">
              Prendre contact <ArrowUpRight size={14} />
            </Link>
            <a href={`mailto:${studio.email}`} className="btn-skye justify-between">
              {studio.email} <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
