import React, { useState } from "react";
import { motion } from "framer-motion";
import { Analytics } from '@vercel/analytics/react';
import { CursorProvider } from "./context/CursorContext";
import RotatedSquareCursor from "./components/RotatedSquareCursor";
import MagneticButton from "./components/MagneticButton";
import InteractiveProjectCard from "./components/InteractiveProjectCard";
import ThemeNotificationPop from "./components/ThemeNotificationPop";
import ThemeToggle from "./components/ThemeToggle";

export default function App() {
  const [formState, setFormState] = useState({ status: 'idle' });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id) || (["deenhub", "deen-ai", "salahtime"].includes(id) ? (document.getElementById("salahtime") || document.getElementById("deenhub") || document.getElementById("deen-ai")) : null);
    if (element) {
      const navOffset = 88;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormState({ status: 'submitting' });

    const formData = new FormData(e.target);
    const formBody = new URLSearchParams();

    formBody.append("entry.1013697644", formData.get("name"));
    formBody.append("entry.403824665", formData.get("email"));
    formBody.append("entry.1284336773", formData.get("message"));

    try {
      await fetch("https://docs.google.com/forms/u/0/d/e/1FAIpQLSclAmCIhe4qrS1QEFG1VP_Zw-Ilet71Ya_bqjYnqauTMXD_sQ/formResponse", {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: formBody.toString()
      });

      setFormState({ status: 'success' });
      e.target.reset();
      setTimeout(() => setFormState({ status: 'idle' }), 5000);
    } catch (error) {
      console.error("Form submission error", error);
      setFormState({ status: 'error' });
    }
  };
  return (
    <CursorProvider>
      <RotatedSquareCursor />
      <div className="ambient-bg" aria-hidden="true" />
      <div className="font-sans text-slate-100 antialiased min-h-screen flex flex-col relative z-0">
        {/* We wrap the generated JSX in a fragment just in case it returned multiple siblings */}
        <>
<div>

  {/* ==========================================
       GLOBAL STICKY NAVIGATION BAR
       ========================================== */}
  <header id="navbar" className="sticky top-0 z-50 transition-all duration-300 w-full border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between min-h-[4.25rem] py-2">
        
        {/* Branding Logo / Title */}
        <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex flex-col items-start group">
          <img src="/assets/logo.png" alt="DEEN LABS Logo" className="h-11 sm:h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300" />
          <span className="text-[9px] uppercase tracking-[0.15em] text-slate-400 font-semibold font-display mt-1 ml-0.5 select-none">Technology Lab</span>
        </a>

        {/* Desktop Navigation Items */}
        <nav className="hidden md:flex items-center space-x-1" aria-label="Main Navigation">
          <a href="#salahtime" onClick={(e) => scrollToSection(e, 'salahtime')} className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-900/50 border border-transparent hover:border-slate-800/60 transition-all duration-200">Salah Time</a>
          <a href="#shadoplane" onClick={(e) => scrollToSection(e, 'shadoplane')} className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-900/50 border border-transparent hover:border-slate-800/60 transition-all duration-200">ShadoPlane</a>
          <a href="#ihateats" onClick={(e) => scrollToSection(e, 'ihateats')} className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-900/50 border border-transparent hover:border-slate-800/60 transition-all duration-200">ihateATS</a>
          
          <a id="topbar-deen-preview-btn" href="/SalahTime/" className="topbar-deen-preview-btn px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#ffd175] hover:text-[#ffe49e] bg-[#059669] hover:bg-[#047857] border border-[#ffd175]/40 hover:border-[#ffd175]/70 rounded-lg transition-all duration-200 flex items-center gap-2 shadow-md shadow-emerald-950/30 group">
            <img src="/splash-icon.png" alt="Salah Time" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 object-contain rounded-full bg-white/95 p-0.5 drop-shadow-sm group-hover:scale-105 transition-transform" />
            <span className="text-[#ffd175] font-bold group-hover:text-[#ffe49e] transition-colors">Launch Salah Time Preview &rarr;</span>
          </a>



          
          <MagneticButton as="a" href="#contact" onClick={(e) => scrollToSection(e, 'contact')} className="ml-3 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-950 bg-gradient-to-r from-brand-gold to-[#ffd175] hover:from-[#c28424] hover:to-brand-gold rounded-lg shadow-lg shadow-amber-950/20 hover:shadow-amber-900/30 transition-all duration-200">
            Connect With Me
          </MagneticButton>
        </nav>

        {/* Mobile Menu Toggle Button */}
        <button 
          id="mobile-menu-btn" 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          className="md:hidden p-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-accent transition-all duration-200" 
          aria-label="Toggle Navigation Menu" 
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>

      </div>
    </div>

    {/* Mobile Drawer Overlay Menu */}
    <div id="mobile-menu" className={`md:hidden bg-slate-950/98 border-b border-slate-900 backdrop-blur-xl transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'block' : 'hidden'}`}>
      <div className="px-3 pt-2 pb-5 space-y-1 sm:px-4">
        <a href="#salahtime" onClick={(e) => scrollToSection(e, 'salahtime')} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-white hover:bg-slate-900/80 rounded-lg border-b border-slate-900 transition-colors">Salah Time</a>
        <a href="#shadoplane" onClick={(e) => scrollToSection(e, 'shadoplane')} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-white hover:bg-slate-900/80 rounded-lg border-b border-slate-900 transition-colors">ShadoPlane</a>
        <a href="#ihateats" onClick={(e) => scrollToSection(e, 'ihateats')} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-white hover:bg-slate-900/80 rounded-lg border-b border-slate-900 transition-colors">ihateATS</a>
        
        <a href="/SalahTime/" className="topbar-deen-preview-btn block px-4 py-3 text-sm font-bold uppercase tracking-wider text-[#ffd175] bg-[#059669] hover:bg-[#047857] rounded-lg border border-[#ffd175]/30 transition-colors flex items-center gap-2.5 shadow-md shadow-emerald-950/20">
          <img src="/splash-icon.png" alt="Salah Time" className="w-7 h-7 shrink-0 object-contain rounded-full bg-white/95 p-0.5 drop-shadow-sm" />
          <span className="text-[#ffd175] font-bold">Launch Salah Time Preview &rarr;</span>
        </a>
        
        <a 
          href="#contact" 
          onClick={(e) => scrollToSection(e, 'contact')} 
          className="block text-center mt-4 mx-2 py-3 text-sm font-semibold uppercase tracking-wider text-slate-950 bg-gradient-to-r from-brand-gold to-[#ffd175] active:from-[#c28424] active:to-brand-gold rounded-lg shadow-lg active:scale-95 transition-transform"
        >
          Connect With Me
        </a>
      </div>
    </div>
  </header>

  {/* ==========================================
       THE HERO SECTION
       ========================================== */}
  <section id="hero" className="relative py-12 sm:py-14 lg:py-16 overflow-hidden flex items-center">
    {/* Grid Overlay Graphics */}
    <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30"></div>
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Hero Information Column */}
        <div className="lg:col-span-7 flex flex-col text-left space-y-8">
          
          {/* Premium Micro-Badge */}
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500/10 to-amber-500/10 border border-teal-500/20 px-3.5 py-1.5 rounded-full w-fit animate-pulse-slow">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
            </span>
            <span className="text-xs font-semibold tracking-wider uppercase text-teal-400 font-display">Multi-Cloud & DevOps Engineering</span>
          </div>

          {/* Bold Display Heading */}
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08] text-white">
            I architect robust <span className="hero-cloud-systems bg-clip-text text-transparent bg-gradient-to-r from-brand-accent via-teal-300 to-[#92e2d6]">cloud systems</span> and build <span className="hero-intelligent-ai bg-clip-text text-transparent bg-gradient-to-r from-brand-gold via-amber-300 to-[#ffeab8]">intelligent AI</span> products.
          </h1>

          {/* Descriptive Subtitle copy */}
          <p className="text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
            Multi-Cloud & DevOps Engineer specializing in autonomous CI/CD pipelines, Infrastructure-as-Code sandboxing, and scalable systems architecture.
          </p>

          {/* Core Call to Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <MagneticButton as="a" href="#consulting" onClick={(e) => scrollToSection(e, 'consulting')} className="px-8 py-4 text-sm font-semibold uppercase tracking-wider text-center text-slate-950 bg-gradient-to-r from-brand-gold to-[#ffd175] hover:from-[#c28424] hover:to-brand-gold rounded-xl shadow-xl shadow-amber-950/20 hover:scale-[1.01] transition-all duration-200">Contact Me</MagneticButton>
            <MagneticButton as="a" href="#products" onClick={(e) => scrollToSection(e, 'products')} className="px-8 py-4 text-sm font-semibold uppercase tracking-wider text-center text-white border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/80 rounded-xl transition-all duration-200">
              Explore Our Lab Products
            </MagneticButton>
          </div>

        </div>

        {/* Hero Visualization Column (Custom CSS Server Cluster nodes graphic) */}
        <div className="lg:col-span-5 flex justify-center items-center relative">
          {/* Ambient Glow backdrops */}
          <div className="absolute w-72 h-72 rounded-full bg-brand-accent/10 blur-[80px] -top-10 -left-10"></div>
          <div className="absolute w-72 h-72 rounded-full bg-brand-gold/10 blur-[80px] -bottom-10 -right-10"></div>

          {/* Graphic Container */}
          <div className="w-full max-w-md bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-2xl backdrop-blur-sm relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-6">
              <div className="flex space-x-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
              </div>
              <span className="text-xs font-mono text-slate-500 tracking-wider">deennode-cluster-01.local</span>
            </div>

            {/* Server Node Blocks */}
            <div className="space-y-4 font-mono text-xs text-slate-300">
              
              {/* Node 1 */}
              <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-lg flex items-center justify-between hover:border-teal-500/30 transition-all duration-200">
                <div className="flex items-center space-x-3">
                  <i className="fa-solid fa-server text-teal-400 text-sm"></i>
                  <div>
                    <p className="font-bold text-white">SALAHTIME-SYNC-01</p>
                    <p className="text-[10px] text-slate-500">Salah Time & Masjid LED Engine</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-teal-400 animate-ping"></span>
                  <span className="text-teal-400 text-[10px] uppercase font-bold">Active</span>
                </div>
              </div>

              {/* Node 2 */}
              <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-lg flex items-center justify-between hover:border-indigo-500/30 transition-all duration-200">
                <div className="flex items-center space-x-3">
                  <i className="fa-solid fa-file-pdf text-indigo-400 text-sm"></i>
                  <div>
                    <p className="font-bold text-white">IHATEATS-CORE-02</p>
                    <p className="text-[10px] text-slate-500">Next.js 16 + Gemini AI Pipeline</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping"></span>
                  <span className="text-indigo-400 text-[10px] uppercase font-bold">Active</span>
                </div>
              </div>

              {/* Node 3 */}
              <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-lg flex items-center justify-between hover:border-amber-500/30 transition-all duration-200">
                <div className="flex items-center space-x-3">
                  <i className="fa-solid fa-shield-halved text-brand-gold text-sm"></i>
                  <div>
                    <p className="font-bold text-white">DEV-CLOUDOPS-GATE</p>
                    <p className="text-[10px] text-slate-500">Reverse proxy & CDN firewall</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-gold animate-ping"></span>
                  <span className="text-brand-gold text-[10px] uppercase font-bold">Secure</span>
                </div>
              </div>

            </div>

            {/* Terminal Output Area */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 mt-5 font-mono text-[10px] text-slate-400 leading-relaxed max-h-32 overflow-y-auto">
              <p className="text-teal-400">&gt; Booting Deen-Labs main orchestrator...</p>
              <p className="text-slate-500">[INFO] Connecting to postgres-pgvector.db.secure...</p>
              <p className="text-slate-500">[SUCCESS] Vector databases verified (Cosine limit: 0.15).</p>
              <p className="text-slate-500">[INFO] Gemini structured output pipeline (Zod v4): READY.</p>
              <p className="text-slate-500">[STATUS] All services cluster nodes reporting HEALTHY.</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  </section>

  {/* ==========================================
       THE PRODUCTS SECTION (Showcase Container)
       ========================================== */}
  <section id="products" className="py-16 sm:py-20 border-t border-slate-900 bg-zinc-950/30 relative">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Section Heading */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 flex flex-col items-center">
        <h2 className="inline-block font-display font-semibold text-xs tracking-widest text-brand-accent uppercase border border-teal-500/20 bg-teal-500/5 px-3.5 py-1.5 rounded-full mb-4">
          Proprietary Software Systems
        </h2>
        <h3 className="font-display font-bold text-3xl sm:text-4xl text-white">
          My Engineering Projects
        </h3>
        <p className="text-sm sm:text-base text-slate-400 mt-4 leading-relaxed">
          I construct specialized vertical applications utilizing strict RAG frameworks, high-speed semantic document optimizers, and automated code-compiling architectures.
        </p>
        <div className="w-16 h-1 bg-gradient-to-r from-brand-accent to-[#80c0a1] rounded-full mt-6"></div>
      </div>

      {/* Products List (Horizontal Rows) */}
      <div className="space-y-8 sm:space-y-10">

        {/* ==========================================
             SALAH TIME PRODUCT SHOWCASE (Row 1)
             ========================================== */}
        <InteractiveProjectCard id="salahtime" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 sm:p-7 hover:border-teal-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-teal-950/10 group relative overflow-hidden">

          {/* Top subtle glow line */}
          <div className="absolute -top-6 sm:-top-8 -left-6 sm:-left-8 -right-6 sm:-right-8 h-[2px] bg-gradient-to-r from-brand-accent to-emerald-500"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Copy & Details */}
            <div className="lg:col-span-7 flex flex-col space-y-5">
              <div className="flex items-center space-x-4">
                <img 
                  src="/splash-icon.png" 
                  alt="Salah Time Logo" 
                  className="h-20 w-20 sm:h-24 sm:w-24 object-contain shrink-0 group-hover:scale-105 transition-transform duration-300" 
                  style={{ filter: 'drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.28)) drop-shadow(0 0 16px rgba(20, 184, 166, 0.28))' }}
                />
                <div>
                  <h4 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">Salah Time: Masjid & Prayer Companion</h4>
                  <p className="text-xs text-slate-400">140+ Masjid Network, Authentic Digital LED Boards & System-Wide Content Shield</p>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Salah Time is an all-in-one masjid & daily prayer companion engineered for congregational Salah, live Mahmood Watch Co. digital LED timetable synchronization, and 24/7 device-level content shielding. Featuring live crowd-verified Masjid Jama'at timings across 140+ masajid, authentic Mahmood Watch Co. digital LED timing boards, weekly Jumu'ah Khutbah topics, Custom Azkar, 12-Month Hijri Fasting Calendar, and 24/7 native Accessibility + Private DNS content shielding.
              </p>

              {/* Core Feature Highlights (2x2 Grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="flex items-start space-x-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5">
                  <div className="h-7 w-7 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
                    <i className="fa-solid fa-tv text-xs"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-white text-xs">Live Masjid LED Boards</p>
                    <p className="text-[10.5px] text-slate-400 leading-snug">Mahmood Watch Co. digital matrix with Fajr intervals, rain alerts & live Jama'at sync.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5">
                  <div className="h-7 w-7 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
                    <i className="fa-solid fa-mosque text-xs"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-white text-xs">140+ Masajid & Jumu'ah</p>
                    <p className="text-[10.5px] text-slate-400 leading-snug">GPS & A–Z masjid discovery, weekly Khutbah topics & Khadim-e-Masjid leaderboard.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5">
                  <div className="h-7 w-7 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
                    <i className="fa-solid fa-shield-halved text-xs"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-white text-xs">System-Wide Content Shield</p>
                    <p className="text-[10.5px] text-slate-400 leading-snug">Android Accessibility & Private DNS blocker with 4-digit SHA-256 PIN lock & clean streak stats.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5">
                  <div className="h-7 w-7 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
                    <i className="fa-solid fa-table-cells-large text-xs"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-white text-xs">Spiritual Hub & Offline Solar</p>
                    <p className="text-[10.5px] text-slate-400 leading-snug">Custom Azkar sync, 99 Names audio, 12-month Hijri fasting & solar start/end times.</p>
                  </div>
                </div>
              </div>

              {/* Tech badges */}
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">React Native</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Expo</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">FastAPI & Python</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Google Gemini API</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">RAG Pipeline</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">GPS Geolocation</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">DoH DNS Filter</span>
              </div>

              {/* Action buttons (Symmetrical Heights & Aligned Layout) */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <MagneticButton
                  as="a"
                  href="/SalahTime/"
                  className="h-12 px-5 text-xs font-bold uppercase tracking-wider text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 rounded-xl shadow-lg shadow-teal-950/20 transition-all duration-200 inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
                >
                  <img src="/splash-icon.png" alt="Salah Time" className="w-7 h-7 shrink-0 object-contain rounded-full bg-white/95 p-0.5 drop-shadow-sm" />
                  <span>Launch Salah Time Preview &rarr;</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="/assets/deen-app-v3.2.0.apk"
                  download="SalahTime-v3.2.0.apk"
                  className="h-12 px-5 text-xs font-bold uppercase tracking-wider text-slate-950 bg-gradient-to-r from-[#fcd34d] to-[#fbbf24] hover:from-[#fbbf24] hover:to-[#f59e0b] rounded-xl shadow-lg shadow-amber-950/20 transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <i className="fa-solid fa-download text-xs"></i>
                  <span>Download App (v3.2.0)</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="https://github.com/Deen-Labs/Deen-AI"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-5 text-xs font-bold uppercase tracking-wider text-slate-200 border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/80 rounded-xl transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <i className="fa-brands fa-github text-sm"></i>
                  <span>Explore Codebase</span>
                </MagneticButton>
              </div>

            </div>

            {/* Right Column: Interactive Mockup & Status Banner */}
            <div className="lg:col-span-5 flex flex-col space-y-3">
              <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-4 sm:p-5 font-mono text-[10.5px] text-slate-300 leading-relaxed shadow-inner">
                <div className="flex items-center justify-between pb-3 border-b border-slate-900 mb-4">
                  <span className="text-teal-400 font-bold text-[10px] flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400 inline-block animate-pulse"></span>
                    <span>SALAHTIME NETWORK & LED TELEMETRY v3.2.0</span>
                  </span>
                  <span className="text-[9px] text-emerald-400 font-bold">FIRESTORE: VERIFIED</span>
                </div>
                <div className="space-y-2">
                  <p className="text-slate-400"><span className="text-brand-gold font-bold">&gt; masjid_sync:</span> Historic Makkah Masjid (Muazzin Verified)</p>
                  
                  {/* Authentic Digital LED Timing Matrix */}
                  <div className="bg-[#080808] border-2 border-[#4a3321] rounded-lg p-2 font-mono text-[9.5px] space-y-1 shadow-inner my-2">
                    <div className="grid grid-cols-[1.3fr_1fr_1fr] items-center text-slate-400 border-b border-white/10 pb-1 px-2 text-[8px] font-bold tracking-wider">
                      <span className="text-left">PRAYER</span>
                      <span className="text-[#00ff66] text-center">ATHAN (GREEN)</span>
                      <span className="text-[#ff3333] text-right">JAMA'AT (RED)</span>
                    </div>
                    <div className="grid grid-cols-[1.3fr_1fr_1fr] items-center py-1 px-2 border border-transparent">
                      <span className="text-slate-300 font-bold text-left">FAJR (+25m)</span>
                      <span className="text-[#00ff66] font-bold text-center font-mono drop-shadow-[0_0_1.5px_#00ff66]">04:58 AM</span>
                      <span className="text-[#ff3333] font-bold text-right font-mono drop-shadow-[0_0_1.5px_#ff3333]">05:23 AM</span>
                    </div>
                    <div className="grid grid-cols-[1.3fr_1fr_1fr] items-center py-1 px-2 bg-emerald-950/50 rounded text-emerald-400 font-bold border border-emerald-500/30">
                      <span className="text-emerald-400 font-bold text-left flex items-center gap-1">
                        <span className="text-[8px] text-emerald-400">▶</span>
                        <span>ASR (CURRENT)</span>
                      </span>
                      <span className="text-[#00ff66] font-bold text-center font-mono drop-shadow-[0_0_1.5px_#00ff66]">03:36 PM</span>
                      <span className="text-[#ff3333] font-bold text-right font-mono drop-shadow-[0_0_1.5px_#ff3333]">04:15 PM</span>
                    </div>
                    <div className="grid grid-cols-[1.3fr_1fr_1fr] items-center py-1 px-2 border border-transparent">
                      <span className="text-slate-300 font-bold text-left">MAGHRIB</span>
                      <span className="text-[#00ff66] font-bold text-center font-mono drop-shadow-[0_0_1.5px_#00ff66]">05:58 PM</span>
                      <span className="text-[#ff3333] font-bold text-right font-mono drop-shadow-[0_0_1.5px_#ff3333]">06:05 PM</span>
                    </div>
                  </div>

                  <p className="text-slate-400">[1] khadim_guard: Pre-flight Firestore diff check PASSED (+10 Sadaqah pts)</p>
                  <p className="text-cyan-400">[2] device_shield: Accessibility + AdGuard Family DNS ACTIVE (67 Days Clean)</p>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-900 text-[11px] text-slate-200 mt-2 font-sans border-l-2 border-l-emerald-500">
                    "Indeed, prayer has been decreed upon the believers a decree of specified times." 
                    <span className="block mt-1 text-[10px] font-mono font-bold text-brand-gold">— Qur'an (4:103) [Mahmood Watch Co. Board Sync]</span>
                  </div>
                </div>

                {/* Service Health Indicators */}
                <div className="mt-4 pt-3 border-t border-slate-900/80 grid grid-cols-3 gap-1.5 text-[9px] text-slate-400 font-sans">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span className="truncate">DNS Shield: ACTIVE</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                    <span className="truncate">140+ Masajid: OK</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    <span className="truncate">LED Ticker: LIVE</span>
                  </div>
                </div>
              </div>

              {/* Production Status Banner (Positioned directly below the Code Preview Card) */}
              <div className="flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl shadow-sm">
                <i className="fa-solid fa-circle-check text-emerald-400 mt-0.5 text-xs shrink-0"></i>
                <p className="text-[11px] text-emerald-200/90 leading-relaxed">
                  <strong>Fully Built & Actively Maintained:</strong> This application is fully built, production-ready, and regularly maintained with new features, performance optimizations, and verified Islamic data updated whenever required.
                </p>
              </div>
            </div>

          </div>
        
</InteractiveProjectCard>

        {/* ==========================================
             SHADOPLANE PRODUCT SHOWCASE (Row 3)
             ========================================== */}
        <InteractiveProjectCard id="shadoplane" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 sm:p-7 hover:border-blue-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-950/10 group relative overflow-hidden">
          {/* Top subtle glow line */}
          <div className="absolute -top-6 sm:-top-8 -left-6 sm:-left-8 -right-6 sm:-right-8 h-[2px] bg-gradient-to-r from-blue-500 to-cyan-400"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Copy & Details */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex flex-col items-start space-y-2">
                <img 
                  src="/assets/shadoplane-logo.png" 
                  alt="ShadoPlane" 
                  className="h-9 sm:h-11 w-auto max-w-[260px] object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_0_20px_rgba(59,130,246,0.3)]" 
                />
                <p className="text-xs text-slate-400">IaC Containment Firewall & Verification Gateway</p>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                ShadoPlane is a deterministic IaC containment firewall and verification gateway designed for Agentic DevOps. It intercepts agent-authored Terraform and executes it inside an isolated, rootless <strong>Docker sandbox</strong> with stripped host credentials and network egress restricted to <strong>LocalStack</strong>. Powered by <strong>Change-Risk Intelligence</strong> and fail-closed <strong>Checkov</strong> scanning, it proactively detects destructive state drops (RDS/S3/KMS) and IAM privilege broadening before issuing an immutable <strong>SHA-256 Attestation</strong>.
              </p>

              {/* Tech badges */}
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Python</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Docker</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Terraform</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">LocalStack</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Checkov</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">GitHub Actions</span>
              </div>

              {/* Action buttons (Symmetrical Heights & Aligned Layout) */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <MagneticButton
                  as="a"
                  href="https://shadowplane.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-6 text-xs font-bold uppercase tracking-wider text-slate-950 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-300 hover:to-cyan-300 rounded-xl shadow-lg shadow-cyan-950/20 transition-all duration-200 inline-flex items-center justify-center whitespace-nowrap"
                >
                  <span>Visit Site</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="https://hub.docker.com/r/goldsteatlh/shadowplane"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-5 text-xs font-bold uppercase tracking-wider text-slate-200 border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/80 rounded-xl transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <i className="fa-brands fa-docker text-sm"></i>
                  <span>Docker Hub</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="https://github.com/GOLDSTEALTH/ShadowPlane"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-5 text-xs font-bold uppercase tracking-wider text-slate-200 border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/80 rounded-xl transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <i className="fa-brands fa-github text-sm"></i>
                  <span>Explore Codebase</span>
                </MagneticButton>
              </div>

            </div>

            {/* Right Column: Interactive Mockup */}
            <div className="lg:col-span-5">
              <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-4 sm:p-5 font-mono text-[10.5px] text-slate-300 leading-relaxed shadow-inner">
                <div className="flex items-center justify-between pb-3 border-b border-slate-900 mb-4">
                  <span className="text-blue-400 font-bold text-[10px] flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block animate-pulse"></span>
                    <span>SHADOPLANE GATEKEEPER</span>
                  </span>
                  <span className="text-[9px] text-slate-500">ENV: SANDBOX</span>
                </div>
                <div className="space-y-2">
                  <p className="text-slate-500">&gt; shadoplane --target-dir ./infra</p>
                  <p className="text-slate-500">[1] Mounting isolated Docker sandbox container...</p>
                  <p className="text-cyan-400">[2] Checkov static analysis: 0 violations (PASS).</p>
                  <p className="text-amber-400">[3] Change-Risk Intelligence: Plan verified (LOW RISK).</p>
                  <p className="text-emerald-400">[4] LocalStack apply complete. Evidence hash signed.</p>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-900 text-[11px] text-slate-200 mt-2 font-sans border-l-2 border-l-emerald-500">
                    Attestation passed. Blast radius contained.
                    <span className="block mt-1 text-[10px] font-mono font-bold text-emerald-400">SHA-256: 3515fb25... | sys.exit(0)</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </InteractiveProjectCard>

        {/* ==========================================
             IHATEATS PRODUCT SHOWCASE (Row 2)
             ========================================== */}
        <InteractiveProjectCard id="ihateats"   className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 sm:p-7 hover:border-indigo-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-950/10 group relative overflow-hidden">
          {/* Top subtle glow line */}
          <div className="absolute -top-6 sm:-top-8 -left-6 sm:-left-8 -right-6 sm:-right-8 h-[2px] bg-gradient-to-r from-indigo-500 to-violet-500"></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Copy & Details */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex flex-col items-start space-y-2">
                <img 
                  src="/assets/ihateats-logo.png" 
                  alt="ihateATS" 
                  className="h-9 sm:h-11 w-auto max-w-[260px] object-contain group-hover:scale-105 transition-transform duration-300" 
                  style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.95)) drop-shadow(0 2px 8px rgba(0, 0, 0, 0.6))' }}
                />
                <p className="text-xs text-slate-400">AI-powered, 100% free ATS resume builder</p>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                ihateATS (ResumeLabs) transforms raw notes, old drafts, or LinkedIn profiles into recruiter-tested, ATS-optimized resumes. Engineered with a schema-bound <strong>Gemini AI pipeline</strong> using <strong>Zod v4</strong> for PDF parsing and XYZ bullet rewriting with 3-model failover, secured Razorpay checkout, timing-safe HMAC-SHA256 tokens, and dual export for LaTeX (.tex) and print PDF.
              </p>

              {/* Tech badges */}
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Next.js 16</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">TypeScript</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Zod v4</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Gemini API</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">Razorpay</span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-950/70 border border-slate-800 text-slate-300 rounded-md">LaTeX & PDF</span>
              </div>

              {/* Action buttons (Symmetrical Heights & Aligned Layout) */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <MagneticButton
                  as="a"
                  href="https://ihateats.deenlabs.tech/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-6 text-xs font-bold uppercase tracking-wider text-slate-950 bg-gradient-to-r from-indigo-400 to-violet-500 hover:from-indigo-300 hover:to-violet-400 rounded-xl shadow-lg shadow-indigo-950/20 transition-all duration-200 inline-flex items-center justify-center whitespace-nowrap"
                >
                  <span>Visit Site</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="https://github.com/Deen-Labs/ihateATS"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-5 text-xs font-bold uppercase tracking-wider text-slate-200 border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/80 rounded-xl transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <i className="fa-brands fa-github text-sm"></i>
                  <span>View Codebase</span>
                </MagneticButton>
              </div>
            </div>

            {/* Right Column: Interactive Mockup */}
            <div className="lg:col-span-5">
              <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-4 sm:p-5 shadow-inner flex flex-col sm:flex-row gap-4 justify-between">
                
                {/* Left Visual Score gauge dial */}
                <div className="flex flex-col items-center justify-center p-3 border border-slate-800 bg-slate-900/20 rounded-lg text-center flex-1">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono mb-2">ATS Score</span>
                  <div className="relative flex items-center justify-center h-16 w-16">
                    <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="text-teal-400" strokeDasharray="95, 100" strokeWidth="3.2" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <span className="font-display font-bold text-base text-white">95%</span>
                  </div>
                  <span className="text-[10px] text-teal-400 font-mono mt-2 uppercase font-bold">ATS Optimal</span>
                </div>

                {/* Right Visual React-PDF compilation panel */}
                <div className="flex-2 flex flex-col justify-center space-y-2 font-mono text-[9px] text-slate-400 border-l border-slate-900 sm:pl-4">
                  <p className="text-indigo-400">&gt; LabEngine.matchJob()</p>
                  <div className="text-slate-300">
                    <span className="text-red-400 line-through">"did database tuning"</span> 
                    <span className="text-green-400 block font-bold">&gt; "Architected PostgreSQL cluster."</span>
                  </div>
                  <div className="flex items-center space-x-2 pt-1 border-t border-slate-900 mt-2">
                    <i className="fa-solid fa-circle-check text-green-400"></i>
                    <span className="text-[8px] uppercase tracking-wider text-slate-500">Zod v4 Pipeline: VERIFIED</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </InteractiveProjectCard>

      </div>
    </div>
  </section>

  {/* ==========================================
       THE CONSULTING & INFRASTRUCTURE SECTION
       ========================================== */}
  <section id="consulting" className="py-24 border-t border-slate-900 relative">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-slate-950/60 backdrop-blur-xl border border-slate-800/50 rounded-3xl sm:rounded-[2.5rem] p-4 sm:p-8 md:p-12 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Side: Copy details */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <h2 className="inline-block font-display font-semibold text-xs tracking-widest text-brand-gold uppercase border border-amber-500/20 bg-amber-500/5 px-3.5 py-1.5 rounded-full w-fit">
                DevOps & Platform Engineering
              </h2>
              <h3 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
                Architecting Resilient CI/CD & Cloud Infrastructure
              </h3>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              I am a Multi-Cloud & DevOps Engineer who builds resilient, automated cloud infrastructure. Beyond provisioning backend environments, my full-stack background allows me to build custom developer tools, agentic sandboxes like ShadoPlane, and deployment pipelines from the ground up. I extend this architectural control to the client side, engineering native Android applications with complete end-to-end backend integration.
            </p>
    
              {/* Key Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                
                <motion.div 
                  whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(226, 162, 59, 0.15)" }} 
                  className="flex items-start space-x-3.5 p-3 rounded-xl border border-transparent hover:border-amber-500/20 hover:bg-slate-900/50 transition-colors "
                >
                  <div className="h-10 w-10 shrink-0 bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-brand-gold rounded-lg">
                    <i className="fa-solid fa-code-commit text-sm"></i>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-white">Infrastructure as Code</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Using Terraform, OpenTofu & Ansible to build declarative, version-controlled multi-cloud environments.</p>
                  </div>
                </motion.div>
    
                <motion.div 
                  whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(226, 162, 59, 0.15)" }} 
                  className="flex items-start space-x-3.5 p-3 rounded-xl border border-transparent hover:border-amber-500/20 hover:bg-slate-900/50 transition-colors "
                >
                  <div className="h-10 w-10 shrink-0 bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-brand-gold rounded-lg">
                    <i className="fa-solid fa-rotate text-sm"></i>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-white">CI/CD Pipeline Automation</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Engineering GitHub Actions, Jenkins, and FastMCP sandboxes for automated testing and secure releases.</p>
                  </div>
                </motion.div>
    
                <motion.div 
                  whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(30, 143, 130, 0.15)" }} 
                  className="flex items-start space-x-3.5 p-3 rounded-xl border border-transparent hover:border-teal-500/20 hover:bg-slate-900/50 transition-colors "
                >
                  <div className="h-10 w-10 shrink-0 bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 rounded-lg">
                    <i className="fa-solid fa-cubes text-sm"></i>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-white">Container Orchestration</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Managing Docker containers, LocalStack cloud simulations, and Kubernetes cluster foundations.</p>
                  </div>
                </motion.div>
    
                <motion.div 
                  whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(59, 130, 246, 0.15)" }} 
                  className="flex items-start space-x-3.5 p-3 rounded-xl border border-transparent hover:border-blue-500/20 hover:bg-slate-900/50 transition-colors "
                >
                  <div className="h-10 w-10 shrink-0 bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 rounded-lg">
                    <i className="fa-solid fa-code text-sm"></i>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-white">Full-Stack Engineering</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Python, TypeScript, Next.js 16, Kotlin, and Gemini AI pipelines bridging software and cloud infrastructure.</p>
                  </div>
                </motion.div>
    
              </div>
            </div>
            
            {/* Right Side: Structured Team Info */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <div className="w-full max-w-[420px] bg-slate-950/60 border border-slate-800/80 rounded-3xl p-3 sm:p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
            {/* Glow background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-b from-brand-gold/10 to-transparent blur-[60px] rounded-full pointer-events-none -z-10"></div>
            
            <div className="flex items-center justify-between mb-6 border-b border-slate-800/60 pb-4">
              <h4 className="font-display font-bold text-xl text-white">About Me</h4>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest bg-slate-900 px-2 py-1 rounded">Core Team</span>
            </div>
            
            <div className="space-y-4">
              
              {/* Team Member 1 */}
              <div className="group relative p-4 sm:p-8 bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800 hover:border-amber-500/40 rounded-2xl transition-all duration-300 overflow-hidden ">
                  {/* Background Hover Glow */}
                  <div className="absolute inset-0 bg-gradient-to-b from-amber-500/0 via-amber-500/5 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-all duration-1000 ease-in-out pointer-events-none"></div>
                  
                  <div className="flex flex-col items-center text-center relative z-10">
                    
                    {/* Enlarged Avatar Placeholder */}
                    <div className="h-24 w-24 mb-4 shrink-0 rounded-full bg-slate-900 flex items-center justify-center shadow-lg border-4 border-slate-900/50 overflow-hidden group-hover:scale-105 group-hover:shadow-amber-500/20 transition-all duration-300">
                      <img src="/assets/profile.jpg" alt="Syed Aamair" className="w-full h-full object-cover object-top" />
                    </div>
                    
                    <div className="flex-1 w-full">
                      <h5 className="font-bold text-lg sm:text-xl text-white group-hover:text-amber-300 transition-colors tracking-tight">Syed Aamair Shareef Ahmed</h5>
                      <p className="text-[11px] sm:text-xs text-brand-gold font-medium mt-1.5 uppercase tracking-wide">Multi-Cloud & DevOps Engineer</p>
                        
                        
                      
                      {/* Interactive Action Buttons with Individual Glows */}
                        <div className="mt-6 flex flex-col gap-3 w-full sm:max-w-[340px] mx-auto">
                          
                          {/* Resume Button */}
                          <a href="/assets/resume.pdf" download="Syed_Aamair_Resume.pdf" className="inline-flex items-center justify-center w-full px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-gold to-[#ffd175] hover:from-[#c28424] hover:to-brand-gold border border-amber-500/30 text-sm text-slate-950 font-bold transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(226,162,59,0.5)] relative z-20">
                            <i className="fa-solid fa-file-pdf text-lg mr-2.5"></i> Download Resume
                          </a>
                          
                          {/* Social Row */}
                          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
                            <a href="https://linkedin.com/in/syed-aamair" target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex justify-center items-center px-4 py-2.5 rounded-xl bg-[#0a66c2]/10 hover:bg-[#0a66c2]/20 border border-[#0a66c2]/30 text-sm text-[#0a66c2] font-semibold transition-all duration-300 hover:scale-[1.05] hover:shadow-[0_0_20px_rgba(10,102,194,0.6)]  relative z-20">
                              <i className="fa-brands fa-linkedin text-lg mr-2"></i> syed-aamair
                            </a>
                            <a href="https://github.com/GOLDSTEALTH" target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex justify-center items-center px-4 py-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 text-sm text-slate-300 font-semibold transition-all duration-300 hover:scale-[1.05] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]  relative z-20">
                              <i className="fa-brands fa-github text-lg mr-2"></i> GOLDSTEALTH
                            </a>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  </section>

  {/* ==========================================
       CONTACT / FOOTER SECTION
       ========================================== */}
  <section id="contact" className="py-20 bg-slate-950 border-t border-slate-900 mt-auto relative">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        
        {/* Left: Quick Contact Info */}
        <div className="md:col-span-6 flex flex-col space-y-6">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
            Partner With Me
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed max-w-md">
            Whether you need bare-metal architecture deployment, optimized database indexing limits, or robust generative AI models, I can assist. Get in touch to schedule a custom technology consult.
          </p>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-slate-300">
              <i className="fa-solid fa-envelope text-brand-gold"></i>
              <a href="mailto:syedaamairshareef@gmail.com" className="text-sm hover:underline hover:text-white transition-colors">syedaamairshareef@gmail.com</a>
            </div>
            <div className="flex items-center space-x-3 text-slate-300">
              <i className="fa-solid fa-location-dot text-brand-gold"></i>
              <span className="text-sm">Hyderabad, Telangana, India</span>
            </div>
          </div>
        </div>

        {/* Right: Professional Contact Form Panel */}
        <div className="md:col-span-6">
          <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-4 sm:p-8 shadow-xl">
            <form id="contact-form" className="space-y-4" onSubmit={handleFormSubmit}>
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Your Name</label>
                <input id="contact-name" name="name" type="text" placeholder="John Doe" required className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-brand-accent transition-colors" />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
                <input id="contact-email" name="email" type="email" placeholder="john@company.com" required className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-brand-accent transition-colors" />
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Brief Message</label>
                <textarea id="contact-message" name="message" rows="3" placeholder="Tell me about your infrastructure or AI needs..." required className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-brand-accent transition-colors resize-none"></textarea>
              </div>
              <button 
                type="submit" 
                disabled={formState.status === 'submitting'}
                className={`w-full py-3 text-xs font-bold uppercase tracking-wider rounded-lg shadow-lg transition-all duration-200 ${
                  formState.status === 'success' 
                    ? 'bg-gradient-to-r from-emerald-400 to-emerald-500 text-white' 
                    : 'text-slate-950 bg-gradient-to-r from-brand-gold to-[#ffd175] hover:from-[#c28424] hover:to-brand-gold'
                }`}
              >
                {formState.status === 'submitting' ? (
                  <span><i className="fa-solid fa-circle-notch fa-spin mr-2"></i> Sending...</span>
                ) : formState.status === 'success' ? (
                  <span><i className="fa-solid fa-check mr-2"></i> Message Sent!</span>
                ) : (
                  'Submit Consultation Request'
                )}
              </button>
              {formState.status === 'error' && (
                <p className="text-xs text-red-400 text-center mt-2">Failed to send message. Please try again.</p>
              )}
            </form>
          </div>
        </div>

      </div>

      {/* Copyright Area */}
      <div className="mt-16 pt-8 border-t border-slate-900/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>&copy; 2026 Syed Aamair. All rights reserved. Building mindful, scalable systems.</p>
        <div className="flex items-center space-x-6 mt-4 sm:mt-0">
          <a href="https://linkedin.com/in/syed-aamair" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-[#0a66c2] transition-colors">
              <i className="fa-brands fa-linkedin text-[14px]"></i> 
              <span>LinkedIn</span>
            </a>
            <a href="https://github.com/GOLDSTEALTH" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-slate-300 transition-colors">
              <i className="fa-brands fa-github text-[14px]"></i> 
              <span>GitHub</span>
            </a>
          <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
        </div>
      </div>

    </div>
  </section>

  {/* ==========================================
       MOBILE NAV DRAWER OPEN/CLOSE JAVASCRIPT
       ========================================== */}
  
</div>
        </>
      </div>
      <ThemeNotificationPop />
      <Analytics />
    </CursorProvider>
  );
}






