import React, { useState } from "react";
import { useContent } from "../contexts/ContentContext";
import { Play, Youtube, Instagram, ExternalLink } from "lucide-react";
import { absUrl } from "../lib/api";

const Video = () => {
  const { videos } = useContent();
  const [filter, setFilter] = useState("TOUT");
  const list = filter === "TOUT" ? videos : videos.filter((v) => v.platform === filter);

  return (
    <div className="text-neutral-200">
      <section className="px-6 md:px-10 pt-16 pb-10 border-b border-[#161616]">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-start justify-between font-mono text-[0.68rem] tracking-[0.22em] text-neutral-500 uppercase mb-10">
            <span>— Vidéo / 02</span>
            <span>{list.length} / {videos.length} PIÈCES</span>
          </div>
          <h1 className="text-white font-light leading-[0.95] tracking-[-0.02em]" style={{fontSize:"clamp(2.5rem, 7vw, 7rem)"}}>
            Vidéo <span className="italic font-serif text-[#FF680A]">/ Reels</span>
          </h1>
          <p className="mt-8 max-w-xl text-neutral-400 leading-relaxed">
            Réalisations filmées, capsules et reels. Intégration YouTube et Instagram.
          </p>
          <div className="mt-12 flex flex-wrap gap-2">
            {["TOUT", "YOUTUBE", "INSTAGRAM"].map((c) => (
              <button key={c} onClick={() => setFilter(c)}
                className={`px-4 py-2 border font-mono text-[0.7rem] tracking-[0.2em] uppercase transition-colors inline-flex items-center gap-2 ${
                  filter === c ? "border-[#FF680A] text-[#FF680A]" : "border-[#1f1f1f] text-neutral-400 hover:text-white hover:border-[#2a2a2a]"
                }`}>
                {c === "YOUTUBE" && <Youtube size={12} strokeWidth={1.4} />}
                {c === "INSTAGRAM" && <Instagram size={12} strokeWidth={1.4} />}
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 md:px-10 py-16">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {list.map((v) => <VideoCard key={v.id} video={v} />)}
        </div>
      </section>
    </div>
  );
};

const VideoCard = ({ video }) => {
  const [play, setPlay] = useState(false);
  const isYT = video.platform === "YOUTUBE";
  const ytId = isYT ? extractYT(video.embed) : "";
  const thumb = isYT && ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null;
  const ytEmbedUrl = isYT ? toYTEmbed(video.embed) : "";
  const aspect = isYT ? "aspect-video" : "aspect-[9/16]";

  // Instagram blocks iframes by CSP — open on Instagram in a new tab instead
  const instagramUrl = !isYT ? video.embed.replace(/\/embed\/?$/, "") : null;

  return (
    <div className="group">
      <div className={`relative ${aspect} overflow-hidden border border-[#141414] bg-black`}>
        {isYT ? (
          play ? (
            <iframe title={video.title} src={ytEmbedUrl + "?autoplay=1"} className="w-full h-full" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          ) : (
            <button type="button" onClick={() => setPlay(true)} className="absolute inset-0 w-full h-full group" aria-label={`Lire ${video.title}`}>
              {video.thumbnail ? (
                <img src={absUrl(video.thumbnail)} alt={video.title} className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity duration-500" />
              ) : ytId ? (
                <img
                  src={`https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`}
                  alt={video.title}
                  className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity duration-500"
                  onError={(e) => {
                    // fallback: maxresdefault is missing for some videos → try hqdefault
                    if (!e.currentTarget.dataset.fallback) {
                      e.currentTarget.dataset.fallback = "1";
                      e.currentTarget.src = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
                    } else if (e.currentTarget.dataset.fallback === "1") {
                      e.currentTarget.dataset.fallback = "2";
                      e.currentTarget.src = `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`;
                    }
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#1a1010] via-[#0d0d0d] to-[#0a0a0a] flex items-center justify-center">
                  <Youtube size={56} className="text-[#FF680A]/70" strokeWidth={1} />
                </div>
              )}
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full border border-[#FF680A]/70 flex items-center justify-center bg-black/40 backdrop-blur-sm group-hover:bg-[#FF680A] group-hover:border-[#FF680A] transition-colors">
                  <Play size={22} className="text-[#FF680A] group-hover:text-[#0a0a0a] ml-1" strokeWidth={1.4} />
                </div>
              </div>
              <div className="absolute top-3 left-3 font-mono text-[0.62rem] tracking-[0.22em] text-neutral-300 bg-black/60 backdrop-blur-sm px-2 py-1 inline-flex items-center gap-2">
                <Youtube size={10} strokeWidth={1.6} />{video.platform}
              </div>
              {video.duration && <div className="absolute bottom-3 right-3 font-mono text-[0.62rem] tracking-[0.22em] text-neutral-200 bg-black/60 backdrop-blur-sm px-2 py-1">{video.duration}</div>}
            </button>
          )
        ) : (
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="absolute inset-0 w-full h-full group block" aria-label={`Voir sur Instagram ${video.title}`}>
            {video.thumbnail ? (
              <img src={absUrl(video.thumbnail)} alt={video.title} className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity duration-500" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#1a1414] via-[#0d0d0d] to-[#0a0a0a] flex items-center justify-center">
                <Instagram size={56} className="text-[#FF680A]/80 group-hover:text-[#FF680A] transition-colors" strokeWidth={1} />
              </div>
            )}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border border-[#FF680A]/70 flex items-center justify-center bg-black/40 backdrop-blur-sm group-hover:bg-[#FF680A] group-hover:border-[#FF680A] transition-colors">
                <Play size={22} className="text-[#FF680A] group-hover:text-[#0a0a0a] ml-1" strokeWidth={1.4} />
              </div>
            </div>
            <div className="absolute top-3 left-3 font-mono text-[0.62rem] tracking-[0.22em] text-neutral-300 bg-black/60 backdrop-blur-sm px-2 py-1 inline-flex items-center gap-2">
              <Instagram size={10} strokeWidth={1.6} />{video.platform}
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-200 bg-black/60 backdrop-blur-sm px-2 py-1 inline-flex items-center gap-1.5">
                <ExternalLink size={10} /> Voir sur Instagram
              </span>
              {video.duration && <span className="font-mono text-[0.62rem] tracking-[0.22em] text-neutral-200 bg-black/60 backdrop-blur-sm px-2 py-1">{video.duration}</span>}
            </div>
          </a>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-white font-light tracking-wide">{video.title}</h3>
          <div className="font-mono text-[0.65rem] tracking-[0.22em] text-neutral-500 uppercase mt-1">{video.client || "—"} {video.year && `· ${video.year}`}</div>
        </div>
        <span className="font-mono text-[0.65rem] tracking-[0.22em] text-neutral-600">{video.code}</span>
      </div>
    </div>
  );
};

function extractYT(url) {
  if (!url) return "";
  // Supporte: youtube.com/embed/ID, youtube.com/watch?v=ID, youtu.be/ID, shorts/ID
  const patterns = [
    /youtube\.com\/embed\/([^?&/]+)/,
    /youtube\.com\/watch\?v=([^?&]+)/,
    /youtu\.be\/([^?&/]+)/,
    /youtube\.com\/shorts\/([^?&/]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return "";
}

function toYTEmbed(url) {
  const id = extractYT(url);
  return id ? `https://www.youtube.com/embed/${id}` : url;
}

export default Video;
