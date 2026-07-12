import "@/index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "@/components/Layout";
import InstallPrompt from "@/components/InstallPrompt";
import Home from "@/pages/Home";
import RegisterTruck from "@/pages/RegisterTruck";
import PostLoad from "@/pages/PostLoad";
import Listings from "@/pages/Listings";
import Contact from "@/pages/Contact";
import Confirmation from "@/pages/Confirmation";
import RateCalculator from "@/pages/RateCalculator";
import AdminLogin from "@/pages/AdminLogin";
import Admin from "@/pages/Admin";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <InstallPrompt />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/register-truck" element={<RegisterTruck />} />
          <Route path="/post-load" element={<PostLoad />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/rate-calculator" element={<RateCalculator />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/confirmation" element={<Confirmation />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Admin />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
