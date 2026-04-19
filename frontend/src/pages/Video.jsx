import React, { useState } from "react";
import { videos } from "../mock";
import { Play, Youtube, Instagram } from "lucide-react";

const Video = () => {
  const [filter, setFilter] = useState("TOUT");
  const list = filter === "TOUT" ? videos : videos.filter((v) => v.platform === filter);

  return (
    <div className="text-neutral-200">
      {/* HEADER */}
      <section className="px-6 md:px-10 pt-16 pb-10 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-start justify-between font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase mb-10">
            <span>— Vidéo / 02</span>
            <span>{list.length} / {videos.length} PIÈCES</span>
          </div>
          <h1 className="text-white font-light leading-[0.95] tracking-[-0.02em]" style={{fontSize:"clamp(2.5rem, 7vw, 7rem)"}}>
            Vidéo <span className="italic font-serif text-[#f59e0b]">/ Reels</span>
          </h1>
          <p className="mt-8 max-w-xl text-neutral-400 leading-relaxed">
            Réalisations filmées, capsules et reels. Intégration YouTube et Instagram.
          </p>
          <div className="mt-12 flex flex-wrap gap-2">
            {["TOUT", "YOUTUBE", "INSTAGRAM"].map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`px-4 py-2 border font-mono text-[0.7rem] tracking-[0.2em] uppercase transition-colors inline-flex items-center gap-2 ${
                  filter === c
                    ? "border-[#f59e0b] text-[#f59e0b]"
                    : "border-[#1f1f1f] text-neutral-400 hover:text-white hover:border-[#2a2a2a]"
                }`}
              >
                {c === "YOUTUBE" && <Youtube size={12} strokeWidth={1.4} />}
                {c === "INSTAGRAM" && <Instagram size={12} strokeWidth={1.4} />}
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* GRID */}
      <section className="px-6 md:px-10 py-16">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {list.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      </section>
    </div>
  );
};

const VideoCard = ({ video }) => {
  const [play, setPlay] = useState(false);
  const isYT = video.platform === "YOUTUBE";
  const thumb = isYT
    ? `https://img.youtube.com/vi/${extractYT(video.embed)}/hqdefault.jpg`
    : null;
  const aspect = isYT ? "aspect-video" : "aspect-[9/16] md:aspect-[9/16]";

  return (
    <div className="group">
      <div className={`relative ${aspect} overflow-hidden border border-[#141414] bg-black`}>
        {play ? (
          <iframe
            title={video.title}
            src={video.embed + (isYT ? "?autoplay=1" : "")}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlay(true)}
            className="absolute inset-0 w-full h-full group"
            aria-label={`Lire ${video.title}`}
          >
            {isYT && thumb ? (
              <img src={thumb} alt={video.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#111] to-[#0a0a0a] flex items-center justify-center">
                <Instagram size={40} className="text-neutral-700" strokeWidth={1} />
              </div>
            )}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border border-[#f59e0b]/70 flex items-center justify-center bg-black/40 backdrop-blur-sm group-hover:bg-[#f59e0b] group-hover:border-[#f59e0b] transition-colors">
                <Play size={22} className="text-[#f59e0b] group-hover:text-[#0a0a0a] ml-1" strokeWidth={1.4} />
              </div>
            </div>
            <div className="absolute top-3 left-3 font-mono text-[0.62rem] tracking-[0.22em] text-neutral-300 bg-black/60 backdrop-blur-sm px-2 py-1 inline-flex items-center gap-2">
              {isYT ? <Youtube size={10} strokeWidth={1.6} /> : <Instagram size={10} strokeWidth={1.6} />}
              {video.platform}
            </div>
            <div className="absolute bottom-3 right-3 font-mono text-[0.62rem] tracking-[0.22em] text-neutral-200 bg-black/60 backdrop-blur-sm px-2 py-1">
              {video.duration}
            </div>
          </button>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-white font-light tracking-wide">{video.title}</h3>
          <div className="font-mono text-[0.65rem] tracking-[0.22em] text-neutral-500 uppercase mt-1">
            {video.client} · {video.year}
          </div>
        </div>
        <span className="font-mono text-[0.65rem] tracking-[0.22em] text-neutral-600">{video.id}</span>
      </div>
    </div>
  );
};

function extractYT(url) {
  const m = url.match(/embed\/([^?&/]+)/);
  return m ? m[1] : "";
}

export default Video;
