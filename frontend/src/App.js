import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Photography from "./pages/Photography";
import Video from "./pages/Video";
import Graphism from "./pages/Graphism";
import Contact from "./pages/Contact";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/photographie" element={<Photography />} />
            <Route path="/video" element={<Video />} />
            <Route path="/graphisme" element={<Graphism />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </Layout>
        <Toaster theme="dark" position="bottom-right" />
      </BrowserRouter>
    </div>
  );
}

export default App;
