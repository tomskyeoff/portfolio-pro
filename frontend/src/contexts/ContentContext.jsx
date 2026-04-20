import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../lib/api";

const ContentContext = createContext(null);

const DEFAULT_STUDIO = {
  name: "STUDIO SKYE",
  tagline: "Studio de création visuelle",
  subtitle: "Direction artistique · Photographie · Vidéo · Graphisme",
  about: "",
  location: "FR — Disponible en déplacement",
  email: "lestudioskye@gmail.com",
  instagram: "https://www.instagram.com/le_studio_skye",
  founded: "2023",
  heroImage: "",
};

export const ContentProvider = ({ children }) => {
  const [studio, setStudio] = useState(DEFAULT_STUDIO);
  const [services, setServices] = useState([]);
  const [photoCategories, setPhotoCategories] = useState([]);
  const [photographs, setPhotographs] = useState([]);
  const [videos, setVideos] = useState([]);
  const [graphics, setGraphics] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [s, svc, cats, photos, vids, gr] = await Promise.all([
        api.get("/studio").then((r) => r.data).catch(() => DEFAULT_STUDIO),
        api.get("/services").then((r) => r.data).catch(() => []),
        api.get("/photo-categories").then((r) => r.data).catch(() => []),
        api.get("/photographs").then((r) => r.data).catch(() => []),
        api.get("/videos").then((r) => r.data).catch(() => []),
        api.get("/graphics").then((r) => r.data).catch(() => []),
      ]);
      setStudio({ ...DEFAULT_STUDIO, ...s });
      setServices(svc || []);
      setPhotoCategories(cats || []);
      setPhotographs(photos || []);
      setVideos(vids || []);
      setGraphics(gr || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <ContentContext.Provider value={{
      studio, services, photoCategories, photographs, videos, graphics, loading, refresh,
    }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used inside ContentProvider");
  return ctx;
};
