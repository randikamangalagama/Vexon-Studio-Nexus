import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Mail, Phone, Instagram, Loader2, CheckCircle,
  X, ChevronLeft, ChevronRight, FolderOpen, Check, Star, Camera,
} from "lucide-react";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/fade-in";
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useBranding } from "@/context/branding-context";

const SYN: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.1em" };
const SYN_SM: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.25em" };
const OTF: React.CSSProperties = { fontFamily: "'Outfit', sans-serif" };
const GRID: React.CSSProperties = {
  backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)",
  backgroundSize: "50px 50px",
};

// ── Liquid Glass Card ───────────────────────────────────────────────
function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div whileHover={{ y: -4 }} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      transition={{ duration: 0.3 }} className={`relative overflow-hidden ${className}`}
      style={{ background: "rgba(20,20,20,0.4)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "20px", boxShadow: "0 8px 32px rgba(0,0,0,0.8)" }}>
      <motion.div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)", transform: "skewX(-25deg) scaleX(1.5)", zIndex: 1 }}
        initial={{ x: "-150%" }} animate={hovered ? { x: "200%" } : { x: "-150%" }} transition={{ duration: 0.6 }} />
      {children}
    </motion.div>
  );
}

interface PhotoItem { url: string; caption?: string; }
interface Shoot { id: string; title: string; description?: string; coverUrl?: string; photos: PhotoItem[]; visible: boolean; createdAt?: any; }
interface Package { id: string; name: string; price: string; description: string; features: string[]; popular?: boolean; visible: boolean; category: string; }

export default function Photography() {
  const { contact } = useBranding();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 80]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  const [shoots, setShoots] = useState<Shoot[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedShoot, setSelectedShoot] = useState<Shoot | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [form, setForm] = useState({ name: "", email: "", package: "", date: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [formError, setFormError] = useState("");
  const [photoHeroVideoUrl, setPhotoHeroVideoUrl] = useState("");

  useEffect(() => {
    const q = query(collection(db, "shoots"), orderBy("createdAt", "desc"));
    return onSnapshot(q, snap => {
      setShoots(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Shoot, "id">) })).filter(s => s.visible !== false));
    }, () => {});
  }, []);

  useEffect(() => {
    getDoc(doc(db, "site_content", "packages")).then(snap => {
      if (!snap.exists()) return;
      setPackages((snap.data().items ?? []).filter((p: Package) => p.visible !== false));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    getDoc(doc(db, "site_content", "homepage")).then(snap => {
      if (snap.exists()) setPhotoHeroVideoUrl(snap.data().photoHeroVideoUrl ?? "");
    }).catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) { setFormError("Please fill in your name and email."); return; }
    setStatus("loading"); setFormError("");
    try {
      await addDoc(collection(db, "inquiries"), {
        name: form.name, email: form.email,
        service: form.package ? `Photography – ${form.package}` : "Photography Inquiry",
        message: form.message || "No message", date: form.date || "",
        source: "photography_page", createdAt: serverTimestamp(), status: "new",
      });
      await fetch("https://formsubmit.co/ajax/vexonstudiosmain@gmail.com", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, package: form.package || "Not specified", date: form.date || "Not specified", message: form.message || "No message", _subject: `Photography Inquiry – ${form.name}` }),
      });
      setStatus("success"); setForm({ name: "", email: "", package: "", date: "", message: "" });
    } catch { setStatus("error"); setFormError("Something went wrong. Please try again."); }
  };

  const lightboxPhotos = selectedShoot?.photos ?? [];
  const inp = "w-full bg-black/30 border border-white/8 focus:border-white/25 px-4 py-3 outline-none text-sm text-white transition-colors placeholder:text-white/15";

  return (
    <div className="bg-[#050505] min-h-screen">
      <div className="fixed inset-0 pointer-events-none" style={{ ...GRID, zIndex: 0, opacity: 0.8 }} />

      {/* ── HERO ────────────────────────────────────────── */}
      <section className="relative h-screen min-h-[620px] flex items-center justify-center overflow-hidden" style={{ zIndex: 1 }}>
        {/* Video background */}
        {photoHeroVideoUrl && (
          <video className="absolute inset-0 w-full h-full object-cover" src={photoHeroVideoUrl} autoPlay muted loop playsInline />
        )}
        {/* Overlay */}
        <div className="absolute inset-0" style={{ background: photoHeroVideoUrl ? "linear-gradient(to bottom,rgba(5,5,5,0.6) 0%,rgba(5,5,5,0.25) 50%,rgba(5,5,5,0.85) 100%)" : "transparent" }} />
        <div className="absolute inset-0 pointer-events-none" style={GRID} />

        {!photoHeroVideoUrl && (
          <>
            <motion.div className="absolute top-[-15%] right-[-5%] w-[55%] h-[55%] rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle,rgba(212,175,55,0.04) 0%,transparent 65%)", filter: "blur(80px)" }}
              animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} />
            <motion.div className="absolute bottom-[-15%] left-[-5%] w-[50%] h-[50%] rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle,rgba(20,20,20,1) 0%,transparent 70%)", filter: "blur(80px)" }}
              animate={{ x: [0, 15, 0] }} transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }} />
          </>
        )}

        <motion.div style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 flex flex-col items-center justify-center text-center w-full px-6 pt-20">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
            className="flex items-center justify-center gap-5 mb-10">
            <div className="w-14 md:w-20 h-px bg-white/20" />
            <Camera className="w-3 h-3 text-white/30" />
            <div className="w-14 md:w-20 h-px bg-white/20" />
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }}
            style={{ ...SYN, fontSize: "clamp(1.8rem, 6vw, 5rem)", lineHeight: 0.95 }}
            className="font-bold text-white mb-6 max-w-4xl w-full text-center overflow-hidden">
            Photography<br /><span style={{ color: "rgba(255,255,255,0.2)" }}>Studio.</span>
          </motion.h1>

          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.45, duration: 0.5 }}
            className="w-10 h-px bg-white/30 mx-auto mb-8" />

          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            style={OTF} className="text-white/25 text-sm tracking-[0.1em] mb-12 max-w-sm mx-auto leading-relaxed">
            Bespoke photography for moments that deserve to be remembered forever.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#stories" style={SYN}
              className="border border-white/12 text-white/30 hover:border-white/30 hover:text-white px-8 py-3.5 text-[9px] font-bold tracking-widest transition-all duration-300">
              VIEW OUR WORK
            </a>
            <a href="#booking" style={SYN}
              className="bg-white text-black text-[9px] font-bold tracking-widest px-8 py-3.5 hover:bg-white/90 transition-colors">
              BOOK A SHOOT
            </a>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
          className="absolute top-24 left-6 md:left-10 z-20">
          <Link href="/" className="flex items-center gap-2 text-white/20 hover:text-white/60 text-xs tracking-widest transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span style={SYN_SM} className="text-[9px]">MAIN SITE</span>
          </Link>
        </motion.div>

        <motion.div animate={{ y: [0, 7, 0] }} transition={{ duration: 2.5, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="w-px h-12 bg-gradient-to-b from-white/20 to-transparent" />
        </motion.div>
      </section>

      {/* ── STATS BAR ──────────────────────────────────── */}
      <section className="py-8 border-y border-white/5 relative" style={{ zIndex: 1, background: "rgba(20,20,20,0.5)", backdropFilter: "blur(12px)" }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-around items-center gap-6 text-center">
            {[
              { t: "Wedding", s: "Photography" },
              { t: "Portraits", s: "& Events" },
              { t: "Commercial", s: "Shoots" },
            ].map((stat, i) => (
              <div key={i} className="flex items-center">
                <div className="text-center px-8 md:px-12">
                  <h3 style={SYN} className="text-lg font-bold text-white mb-1">{stat.t}</h3>
                  <p style={SYN_SM} className="text-[9px] text-white/20">{stat.s}</p>
                </div>
                {i < 2 && <div className="hidden md:block w-px h-8 bg-gradient-to-b from-transparent via-white/10 to-transparent" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY (OUR WORK) ──────────────────────────── */}
      <section id="stories" className="py-24 relative border-t border-white/5" style={{ zIndex: 1 }}>
        <div className="container px-6 max-w-7xl mx-auto">
          <FadeIn className="flex items-end justify-between gap-6 flex-wrap mb-14">
            <div>
              <span style={SYN_SM} className="text-[9px] text-primary/60 mb-3 block">Our Work</span>
              <h2 style={SYN} className="text-3xl md:text-4xl font-bold text-white">Selected Work</h2>
              <p style={OTF} className="text-white/25 text-sm mt-3">A collection of moments we've had the honour of capturing.</p>
            </div>
            <a href="#booking" style={SYN}
              className="text-[9px] font-bold border border-white/10 text-white/25 hover:border-white/30 hover:text-white px-6 py-3 tracking-widest transition-all duration-200">
              BOOK A SHOOT
            </a>
          </FadeIn>

          {selectedShoot ? (
            <div>
              <div className="flex items-center gap-3 mb-8">
                <button onClick={() => setSelectedShoot(null)} className="flex items-center gap-1.5 text-white/25 hover:text-white transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span style={SYN_SM} className="text-[9px]">ALL WORK</span>
                </button>
                <span className="text-white/10">/</span>
                <span style={SYN} className="text-xs text-white/40">{selectedShoot.title}</span>
              </div>
              {selectedShoot.photos.length === 0 ? (
                <div className="text-center py-20 border border-white/5 text-white/20 text-sm" style={OTF}>No photos in this set yet.</div>
              ) : (
                <div className="columns-1 sm:columns-2 md:columns-3 gap-3 space-y-3">
                  {selectedShoot.photos.map((photo, idx) => (
                    <div key={idx} onClick={() => setLightboxIndex(idx)}
                      className="group cursor-zoom-in break-inside-avoid mb-3 overflow-hidden relative"
                      style={{ border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
                      <img src={photo.url} alt={photo.caption || `Photo ${idx + 1}`}
                        className="w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3" style={{ borderRadius: "12px" }}>
                        {photo.caption && <span style={OTF} className="text-xs text-white/60">{photo.caption}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : shoots.length === 0 ? (
            <div className="py-28 border border-white/5 text-center" style={{ borderRadius: "16px" }}>
              <FolderOpen className="w-10 h-10 mx-auto mb-4 text-white/10" />
              <p style={OTF} className="text-white/20 text-sm">Portfolio coming soon — check back shortly.</p>
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {shoots.map((shoot) => (
                <StaggerItem key={shoot.id}>
                  <button onClick={() => setSelectedShoot(shoot)} className="group w-full text-left transition-all duration-300">
                    <GlassCard className="overflow-hidden cursor-pointer">
                      <div className="aspect-[4/3] overflow-hidden relative bg-black/20">
                        {shoot.coverUrl ? (
                          <img src={shoot.coverUrl} alt={shoot.title}
                            className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><FolderOpen className="w-8 h-8 text-white/8" /></div>
                        )}
                        {shoot.photos?.length > 0 && (
                          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm border border-white/10 px-2.5 py-1 text-[9px] text-white/40" style={SYN_SM}>
                            {shoot.photos.length}
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 style={SYN} className="font-bold text-sm text-white mb-2 group-hover:text-primary transition-colors">{shoot.title}</h3>
                        {shoot.description && <p style={OTF} className="text-white/20 text-xs leading-relaxed line-clamp-2">{shoot.description}</p>}
                      </div>
                    </GlassCard>
                  </button>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* ── PACKAGES ───────────────────────────────────── */}
      <section className="py-24 border-t border-white/5 relative" style={{ zIndex: 1 }}>
        <div className="container px-6 max-w-7xl mx-auto">
          <FadeIn className="mb-14 text-center max-w-xl mx-auto">
            <span style={SYN_SM} className="text-[9px] text-primary/60 mb-4 block">Pricing</span>
            <h2 style={SYN} className="text-3xl md:text-4xl font-bold text-white mb-4">Packages</h2>
            <p style={OTF} className="text-white/25 text-sm leading-relaxed">
              Each package is crafted to suit your unique story. Contact us to create something bespoke.
            </p>
          </FadeIn>

          {packages.length === 0 ? (
            <FadeIn>
              <GlassCard className="max-w-md mx-auto text-center p-12">
                <Camera className="w-10 h-10 text-white/10 mx-auto mb-4" />
                <p style={OTF} className="text-white/25 text-sm mb-6">We craft personalised packages for every vision. Let's talk about yours.</p>
                <a href="#booking" style={SYN}
                  className="inline-flex items-center gap-2 border border-primary text-primary hover:bg-primary hover:text-black transition-all duration-300 px-8 py-3 text-[9px] font-bold tracking-widest">
                  REQUEST A QUOTE
                </a>
              </GlassCard>
            </FadeIn>
          ) : (
            <div className={`grid gap-5 mx-auto ${packages.length === 1 ? "max-w-sm" : packages.length === 2 ? "max-w-2xl grid-cols-1 md:grid-cols-2" : packages.length === 3 ? "max-w-4xl grid-cols-1 md:grid-cols-3" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"}`}>
              {packages.map((pkg, i) => (
                <FadeIn key={pkg.id} delay={i * 0.1}>
                  <GlassCard className={`relative flex flex-col h-full p-8 ${pkg.popular ? "ring-1 ring-primary/30" : ""}`}>
                    {pkg.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-black text-[9px] px-4 py-1 font-bold flex items-center gap-1" style={SYN_SM}>
                        <Star className="w-2.5 h-2.5 fill-black" /> POPULAR
                      </div>
                    )}
                    <div className="mb-6">
                      {pkg.category && <span style={SYN_SM} className="text-[9px] text-primary/50 mb-2 block">{pkg.category}</span>}
                      <h3 style={SYN} className="text-xl font-bold text-white mb-2">{pkg.name}</h3>
                      <div style={SYN} className="text-xl font-bold text-primary mb-3">{pkg.price}</div>
                      <p style={OTF} className="text-white/25 text-sm leading-relaxed">{pkg.description}</p>
                    </div>
                    {pkg.features?.length > 0 && (
                      <ul className="space-y-2.5 mb-8 flex-1">
                        {pkg.features.map((f, j) => (
                          <li key={j} className="flex items-start gap-2.5 text-sm text-white/25" style={OTF}>
                            <Check className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />{f}
                          </li>
                        ))}
                      </ul>
                    )}
                    <a href="#booking" style={SYN}
                      className={`block text-center text-[9px] font-bold tracking-widest py-3 transition-all duration-200 ${pkg.popular ? "bg-primary text-black hover:bg-primary/90" : "border border-white/10 text-white/25 hover:border-white/30 hover:text-white"}`}>
                      GET STARTED
                    </a>
                  </GlassCard>
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── BOOKING FORM ────────────────────────────────── */}
      <section id="booking" className="py-24 border-t border-white/5 relative" style={{ zIndex: 1 }}>
        <div className="container px-6 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
            <FadeIn className="lg:col-span-2">
              <span style={SYN_SM} className="text-[9px] text-primary/60 mb-5 block">Get In Touch</span>
              <h2 style={SYN} className="text-3xl font-bold text-white mb-6 leading-tight">Book a Session</h2>
              <div className="w-10 h-px bg-primary mb-8" />
              <p style={OTF} className="text-white/25 text-sm leading-relaxed mb-10">
                Fill in your details and we'll be in touch within 24 hours to begin planning your session.
              </p>
              <div className="space-y-5">
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-4 text-white/20 hover:text-primary transition-colors group">
                    <span className="w-10 h-10 border border-white/8 flex items-center justify-center group-hover:border-primary/40 transition-colors shrink-0">
                      <Mail className="w-4 h-4" />
                    </span>
                    <span style={OTF} className="text-sm">{contact.email}</span>
                  </a>
                )}
                {contact.phone && (
                  <a href={`tel:${contact.phone}`} className="flex items-center gap-4 text-white/20 hover:text-primary transition-colors group">
                    <span className="w-10 h-10 border border-white/8 flex items-center justify-center group-hover:border-primary/40 transition-colors shrink-0">
                      <Phone className="w-4 h-4" />
                    </span>
                    <span style={OTF} className="text-sm">{contact.phone}</span>
                  </a>
                )}
                {contact.instagram && (
                  <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 text-white/20 hover:text-primary transition-colors group">
                    <span className="w-10 h-10 border border-white/8 flex items-center justify-center group-hover:border-primary/40 transition-colors shrink-0">
                      <Instagram className="w-4 h-4" />
                    </span>
                    <span style={OTF} className="text-sm">Instagram</span>
                  </a>
                )}
              </div>
            </FadeIn>

            <FadeIn delay={0.2} className="lg:col-span-3">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { name: "name", label: "Full Name", type: "text", placeholder: "Your name", required: true },
                    { name: "email", label: "Email", type: "email", placeholder: "your@email.com", required: true },
                  ].map(field => (
                    <div key={field.name}>
                      <label style={SYN_SM} className="text-[9px] text-white/20 block mb-2">{field.label}{field.required && " *"}</label>
                      <input name={field.name} type={field.type} placeholder={field.placeholder} required={field.required}
                        value={form[field.name as keyof typeof form]} onChange={handleChange} className={inp} />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label style={SYN_SM} className="text-[9px] text-white/20 block mb-2">Package</label>
                    <select name="package" value={form.package} onChange={handleChange} className={`${inp} bg-black/30`}>
                      <option value="">Select a package</option>
                      {packages.length > 0
                        ? packages.map(p => <option key={p.id} value={p.name}>{p.name} — {p.price}</option>)
                        : ["Essential", "Standard", "Premium", "Custom"].map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={SYN_SM} className="text-[9px] text-white/20 block mb-2">Preferred Date</label>
                    <input name="date" type="date" value={form.date} onChange={handleChange} className={`${inp} bg-black/30`} />
                  </div>
                </div>
                <div>
                  <label style={SYN_SM} className="text-[9px] text-white/20 block mb-2">Message</label>
                  <textarea name="message" rows={4} value={form.message} onChange={handleChange}
                    placeholder="Tell us about your shoot — the venue, theme, vision…" className={`${inp} resize-none`} />
                </div>
                {formError && <p style={OTF} className="text-red-400 text-sm border border-red-500/20 bg-red-500/5 px-4 py-3">{formError}</p>}
                {status === "success" && (
                  <div className="flex items-center gap-2 border border-green-500/30 bg-green-500/5 px-4 py-3 text-green-400 text-sm" style={OTF}>
                    <CheckCircle className="w-4 h-4" /> Message received — we'll be in touch within 24 hours!
                  </div>
                )}
                <button type="submit" disabled={status === "loading"} style={SYN}
                  className="w-full bg-white text-black text-[9px] font-bold tracking-widest py-4 hover:bg-white/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {status === "loading" ? <><Loader2 className="w-4 h-4 animate-spin" />SENDING…</> : "SEND BOOKING REQUEST"}
                </button>
              </form>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── LIGHTBOX ────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxIndex >= 0 && lightboxPhotos.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/97 z-[100] flex items-center justify-center p-4" onClick={() => setLightboxIndex(-1)}>
            <button onClick={() => setLightboxIndex(-1)} className="absolute top-5 right-5 text-white/25 hover:text-white z-10 p-2"><X className="w-6 h-6" /></button>
            {lightboxPhotos.length > 1 && <>
              <button onClick={e => { e.stopPropagation(); setLightboxIndex(i => (i - 1 + lightboxPhotos.length) % lightboxPhotos.length); }}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-white/25 hover:text-white p-3 z-10"><ChevronLeft className="w-8 h-8" /></button>
              <button onClick={e => { e.stopPropagation(); setLightboxIndex(i => (i + 1) % lightboxPhotos.length); }}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-white/25 hover:text-white p-3 z-10"><ChevronRight className="w-8 h-8" /></button>
            </>}
            <motion.img key={lightboxIndex} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              src={lightboxPhotos[lightboxIndex].url} alt="" className="max-w-full max-h-full object-contain select-none" onClick={e => e.stopPropagation()} />
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/20 text-xs" style={SYN_SM}>
              {lightboxIndex + 1} / {lightboxPhotos.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
