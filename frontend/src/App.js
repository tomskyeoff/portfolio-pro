import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Photography from "./pages/Photography";
import Video from "./pages/Video";
import Graphism from "./pages/Graphism";
import GraphismDetail from "./pages/GraphismDetail";
import Contact from "./pages/Contact";
import { Toaster } from "./components/ui/sonner";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ContentProvider } from "./contexts/ContentContext";
import AdminLogin from "./pages/admin/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminStudio from "./pages/admin/StudioAdmin";
import AdminServices from "./pages/admin/ServicesAdmin";
import AdminCategories from "./pages/admin/CategoriesAdmin";
import AdminPhotos from "./pages/admin/PhotosAdmin";
import AdminVideos from "./pages/admin/VideosAdmin";
import AdminGraphics from "./pages/admin/GraphicsAdmin";
import AdminPassword from "./pages/admin/PasswordAdmin";

const Protected = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{background:"#0a0a0a",minHeight:"100vh"}} />;
  if (!isAuthenticated) return <Navigate to="/backstage/login" replace />;
  return children;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <ContentProvider>
            <Routes>
              {/* Admin auth */}
              <Route path="/backstage/login" element={<AdminLogin />} />
              {/* Admin protected */}
              <Route path="/backstage" element={<Protected><AdminLayout /></Protected>}>
                <Route index element={<AdminDashboard />} />
                <Route path="studio" element={<AdminStudio />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="photos" element={<AdminPhotos />} />
                <Route path="videos" element={<AdminVideos />} />
                <Route path="graphics" element={<AdminGraphics />} />
                <Route path="password" element={<AdminPassword />} />
              </Route>
              {/* Public site */}
              <Route path="/*" element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/photographie" element={<Photography />} />
                    <Route path="/video" element={<Video />} />
                    <Route path="/graphisme" element={<Graphism />} />
                    <Route path="/graphisme/:id" element={<GraphismDetail />} />
                    <Route path="/contact" element={<Contact />} />
                  </Routes>
                </Layout>
              } />
            </Routes>
            <Toaster theme="dark" position="bottom-right" />
          </ContentProvider>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
