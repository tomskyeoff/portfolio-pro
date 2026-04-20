import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import api, { absUrl } from "../lib/api";

const GraphismDetail = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/graphics/${id}`);
        if (!ignore) setItem(data);
      } catch (e) {
        if (!ignore) setError("Projet introuvable.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [id]);

  if (loading) {
    return <div className="px-6 md:px-10 pt-16 pb-40 text-neutral-500 font-mono text-xs tracking-[0.2em] uppercase">Chargement…</div>;
  }
  if (error || !item) {
    return (
      <div className="px-6 md:px-10 pt-16 pb-40">
        <Link to="/graphisme" className="btn-skye inline-flex"><ArrowLeft size={14} /> Retour</Link>
        <div className="mt-8 text-neutral-400">{error || "Projet introuvable."}</div>
      </div>
    );
  }

  return (
    <div className="text-neutral-200">
      <section className="px-6 md:px-10 pt-16 pb-8 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-6 flex-wrap">
          <Link to="/graphisme" className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.22em] uppercase text-neutral-500 hover:text-[#FF680A] transition-colors">
            <ArrowLeft size={14} /> Retour aux projets
          </Link>
          <div className="font-mono text-[0.68rem] tracking-[0.22em] uppercase text-neutral-500">
            {item.code} · {item.type || "Projet"}
          </div>
        </div>
      </section>

      <section className="px-6 md:px-10 py-10 md:py-16">
        <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-6 md:gap-10 items-start">
          <div className="col-span-12 lg:col-span-7">
            <div className="w-full bg-black overflow-hidden border border-[#141414]">
              <img src={absUrl(item.src)} alt={item.title} className="w-full h-auto object-contain" />
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 lg:sticky lg:top-24">
            <div className="border border-[#1f1f1f] bg-[#0d0d0d] p-6 md:p-8">
              <div className="flex items-start justify-between mb-6 gap-4">
                <div>
                  <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-600 uppercase mb-2">Projet</div>
                  <h1 className="text-white font-light tracking-tight" style={{fontSize:"clamp(1.6rem, 2.4vw, 2.2rem)"}}>{item.title}</h1>
                </div>
                {item.type && <span className="font-mono text-[0.68rem] tracking-[0.22em] text-[#FF680A] whitespace-nowrap">{item.type}</span>}
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-5 font-mono text-[0.62rem] tracking-[0.18em] uppercase pt-6 border-t border-[#1f1f1f]">
                <div>
                  <div className="text-neutral-600">Client</div>
                  <div className="text-neutral-100 mt-1 normal-case tracking-normal">{item.client || "—"}</div>
                </div>
                <div>
                  <div className="text-neutral-600">Date</div>
                  <div className="text-neutral-100 mt-1">{item.date || item.year || "—"}</div>
                </div>
                <div>
                  <div className="text-neutral-600">Logiciel</div>
                  <div className="text-neutral-100 mt-1 normal-case tracking-normal">{item.software || "—"}</div>
                </div>
                <div>
                  <div className="text-neutral-600">Thème</div>
                  <div className="text-neutral-100 mt-1 normal-case tracking-normal">{item.theme || "—"}</div>
                </div>
              </div>

              {item.description && (
                <div className="mt-8 pt-8 border-t border-[#1f1f1f]">
                  <div className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-600 uppercase mb-3">Présentation</div>
                  <p className="text-neutral-300 leading-relaxed whitespace-pre-line">{item.description}</p>
                </div>
              )}

              <div className="mt-8 pt-6 border-t border-[#1f1f1f] flex items-center justify-between">
                <Link to="/contact" className="btn-skye primary">
                  Initier un projet similaire <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default GraphismDetail;
