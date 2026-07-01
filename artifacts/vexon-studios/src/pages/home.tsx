import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { Camera, Code, Printer, Video, Star, Quote, MessageSquarePlus, User2 } from "lucide-react";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/fade-in";
import { ReviewModal } from "@/components/ui/review-modal";
import { useBookingModal } from "@/context/booking-context";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, getDoc } from "firebase/firestore";
import { useBranding } from "@/context/branding-context";

const SYN: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.1em" };
const SYN_SM: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.25em" };
const OTF: React.CSSProperties = { fontFamily: "'Outfit', sans-serif" };
const GRID: React.CSSProperties = {
  backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)",
  backgroundSize: "50px 50px",
};

function GlassCard({ children, className = "", onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div whileHover={{ y: -4 }} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={onClick}
      transition={{ duration: 0.3 }} className={`relative overflow-hidden ${className}`}
      style={{ background: "rgba(20,20,20,0.4)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "20px", boxShadow: "0 8px 32px rgba(0,0,0,0.8)" }}>
      <motion.div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)", transform: "skewX(-25deg) scaleX(1.5)", zIndex: 1 }}
        initial={{ x: "-150%" }} animate={hovered ? { x: "200%" } : { x: "-150%" }} transition={{ duration: 0.6 }} />
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { openModal } = useBookingModal();
  const { contact } = useBranding();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, 100]);
  const heroOpacity = useTransform(scrollY, [0, 380], [1, 0]);

  const [reviews, setReviews] = useState<any[]>([]);
  const [heroVideoUrl, setHeroVideoUrl] = useState("");
  const [showreelUrl, setShowreelUrl] = useState<string | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);

  // ALL approved reviews — no limit
  useEffect(() => {
    const q = query(collection(db, "reviews"), where("approved", "==", true));
    return onSnapshot(q, snap => {
      setReviews(snap.docs.map(d => ({ id: d.id, ...(d.data()) })).sort((a: any, b: any) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0)));
    }, () => {});
  }, []);

  useEffect(() => {
    getDoc(doc(db, "site_content", "homepage")).then(snap => {
      if (!snap.exists()) return;
      setHeroVideoUrl(snap.data().heroVideoUrl ?? "");
      setShowreelUrl(snap.data().showreelUrl ?? null);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    getDoc(doc(db, "site_content", "team")).then(snap => {
      if (!snap.exists()) return;
      const d = snap.data();
      if (d.members?.length > 0) setTeamMembers(d.members);
      else {
        const l: any[] = [];
        if (d.member1?.name) l.push({ id: "m1", ...d.member1 });
        if (d.member2?.name) l.push({ id: "m2", ...d.member2 });
        setTeamMembers(l);
      }
    }).catch(() => {});
  }, []);

  function getEmbedUrl(url: string): string | null {
    const tests = [/youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/, /youtu\.be\/([a-zA-Z0-9_-]{11})/, /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/, /vimeo\.com\/(\d+)/];
    for (const re of tests) { const m = url.match(re); if (m) return url.includes("vimeo") ? `https://player.vimeo.com/video/${m[1]}?title=0&byline=0` : `https://www.youtube.com/embed/${m[1]}?rel=0&modestbranding=1`; }
    return null;
  }
  const isDirectVideo = (url: string) => /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url);
  const embedUrl = showreelUrl ? getEmbedUrl(showreelUrl) : null;
  const directVideo = showreelUrl && isDirectVideo(showreelUrl) ? showreelUrl : null;

  const services = [
    { name: "Photography", desc: "Editorial style portraits, event coverage, and commercial product shoots.", icon: <Camera className="w-5 h-5" />, status: "Active", href: "/photography" },
    { name: "Videography", desc: "High-definition video production. Music videos, commercials, and reels.", icon: <Video className="w-5 h-5" />, status: "Active" },
    { name: "Web Design", desc: "Immersive, responsive websites built with modern frameworks and clean code.", icon: <Code className="w-5 h-5" />, status: "Active", href: "/products" },
    { name: "Printing", desc: "Premium quality printing services for branding and marketing materials.", icon: <Printer className="w-5 h-5" />, status: "Available" },
  ];

  return (
    <div className="relative bg-[#050505]">
      <div className="fixed inset-0 pointer-events-none" style={{ ...GRID, zIndex: 0, opacity: 0.8 }} />

      {/* ── HERO ──────────────────────────────────────── */}
      <section className="relative h-screen min-h-[100svh] overflow-hidden" style={{ zIndex: 1 }}>
        {heroVideoUrl && (
          <video className="absolute inset-0 w-full h-full object-cover" src={heroVideoUrl} autoPlay muted loop playsInline />
        )}
        <div className="absolute inset-0" style={{ background: heroVideoUrl ? "linear-gradient(to bottom,rgba(5,5,5,0.55) 0%,rgba(5,5,5,0.3) 50%,rgba(5,5,5,0.88) 100%)" : "rgba(5,5,5,1)" }} />
        <div className="absolute inset-0 pointer-events-none" style={GRID} />
        {!heroVideoUrl && (
          <>
            <motion.div className="absolute top-[-20%] left-[-10%] w-[65%] h-[65%] rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle,rgba(22,22,22,1) 0%,transparent 70%)", filter: "blur(80px)" }}
              animate={{ x: [0, 20, 0], y: [0, -20, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} />
            <motion.div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle,rgba(16,16,16,1) 0%,transparent 70%)", filter: "blur(80px)" }}
              animate={{ x: [0, -15, 0], y: [0, 25, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: -5 }} />
          </>
        )}
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 text-center max-w-5xl mx-auto px-6 flex flex-col items-center justify-center h-full">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
            <span style={SYN_SM} className="text-[9px] text-white/20 border-b border-white/8 pb-2 inline-block">Est. 2022 · Colombo, Sri Lanka</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }}
            style={{ ...SYN, fontSize: "clamp(2.8rem,9vw,7.5rem)", lineHeight: 0.95 }} className="font-bold text-white mb-6">
            Digital<br /><span style={{ color: "rgba(255,255,255,0.2)" }}>Mastery.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            style={OTF} className="text-white/35 text-lg mb-12 max-w-lg font-light tracking-wide leading-relaxed">
            A premium creative studio crafting high-end photography, cinematic video, and immersive digital experiences.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}
            className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/photography">
              <button style={SYN} className="bg-white text-black px-10 py-4 text-[9px] font-bold tracking-widest hover:bg-white/90 transition-colors">VIEW WORK</button>
            </Link>
            <button onClick={() => openModal()} style={SYN}
              className="border border-white/20 bg-white/8 text-white px-10 py-4 text-[9px] font-bold tracking-widest hover:bg-white hover:text-black transition-all duration-300">
              START PROJECT
            </button>
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity }}
            className="w-px h-10 bg-gradient-to-b from-white/30 to-transparent" />
        </motion.div>
      </section>

      {/* ── STATS BAR ─────────────────────────────────── */}
      <section className="py-10 border-y border-white/5 relative" style={{ zIndex: 1, background: "rgba(20,20,20,0.5)", backdropFilter: "blur(12px)" }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-around items-center gap-8 text-center">
            {[{ t: "Premium", s: "Quality Standards" }, { t: "Creative", s: "Direction" }, { t: "Modern", s: "Technology" }].map((stat, i) => (
              <div key={i} className="flex items-center">
                <div className="text-center px-8 md:px-14">
                  <h3 style={SYN} className="text-xl md:text-2xl font-bold text-white mb-1">{stat.t}</h3>
                  <p style={SYN_SM} className="text-[9px] text-white/20">{stat.s}</p>
                </div>
                {i < 2 && <div className="hidden md:block w-px h-10 bg-gradient-to-b from-transparent via-white/12 to-transparent" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EXPERTISE ─────────────────────────────────── */}
      <section id="services" className="py-24 relative border-t border-white/5" style={{ zIndex: 1 }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <FadeIn className="flex flex-col md:flex-row justify-between items-end mb-16">
            <div>
              <h2 style={SYN} className="text-3xl md:text-4xl font-bold text-white mb-1">Expertise</h2>
              <p style={SYN_SM} className="text-[9px] text-white/25 mt-2">Our Core Capabilities</p>
            </div>
            <button onClick={() => openModal()} style={SYN}
              className="hidden md:inline-block text-[9px] font-bold tracking-widest text-white/35 hover:text-white border-b border-white/10 hover:border-white/50 pb-1 transition-all mt-4 md:mt-0">
              GET A QUOTE
            </button>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((s, i) => (
              <FadeIn key={s.name} delay={i * 0.08}>
                {s.href ? (
                  <Link href={s.href}>
                    <GlassCard className="p-8 flex flex-col h-full group cursor-pointer">
                      <div className="w-12 h-12 rounded-full bg-white/8 border border-white/8 flex items-center justify-center mb-6 text-white/50 group-hover:bg-white group-hover:text-black transition-all duration-500 shrink-0">{s.icon}</div>
                      <h3 style={SYN} className="text-[13px] font-bold text-white mb-4">{s.name}</h3>
                      <p style={OTF} className="text-sm text-white/30 leading-relaxed mb-8 flex-grow font-light">{s.desc}</p>
                      <div className="mt-auto pt-4 border-t border-white/6"><span style={SYN_SM} className="text-[9px] text-white/20">{s.status}</span></div>
                    </GlassCard>
                  </Link>
                ) : (
                  <GlassCard className="p-8 flex flex-col h-full group">
                    <div className="w-12 h-12 rounded-full bg-white/8 border border-white/8 flex items-center justify-center mb-6 text-white/50 group-hover:bg-white group-hover:text-black transition-all duration-500 shrink-0">{s.icon}</div>
                    <h3 style={SYN} className="text-[13px] font-bold text-white mb-4">{s.name}</h3>
                    <p style={OTF} className="text-sm text-white/30 leading-relaxed mb-8 flex-grow font-light">{s.desc}</p>
                    <div className="mt-auto pt-4 border-t border-white/6"><span style={SYN_SM} className="text-[9px] text-white/20">{s.status}</span></div>
                  </GlassCard>
                )}
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── THE PROCESS ───────────────────────────────── */}
      <section className="py-24 relative border-t border-white/5" style={{ zIndex: 1 }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <FadeIn className="text-center mb-16">
            <h2 style={SYN} className="text-2xl md:text-3xl font-bold text-white mb-2">The Process</h2>
            <p style={SYN_SM} className="text-[9px] text-white/20">How We Deliver Perfection</p>
          </FadeIn>
          <FadeIn delay={0.1}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              <div className="absolute top-8 left-[16.67%] right-[16.67%] h-px bg-white/8 hidden md:block" />
              {[
                { num: "1", title: "Discovery", desc: "We listen to your vision and understand your core needs." },
                { num: "2", title: "Creation", desc: "We build, shoot, and design using industry-standard tools." },
                { num: "3", title: "Delivery", desc: "Final quality checks and seamless delivery of your assets." },
              ].map((step, i) => (
                <div key={i} className="text-center">
                  <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center relative z-10"
                    style={{ background: "rgba(20,20,20,0.8)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "9999px", boxShadow: "0 8px 32px rgba(0,0,0,0.8)" }}>
                    <span style={SYN} className="text-2xl font-bold text-white">{step.num}</span>
                  </div>
                  <h3 style={SYN} className="text-sm font-bold text-white mb-3">{step.title}</h3>
                  <p style={OTF} className="text-xs text-white/30 leading-relaxed max-w-xs mx-auto">{step.desc}</p>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── OUR TEAM ──────────────────────────────────── */}
      {teamMembers.length > 0 && (
        <section id="team" className="py-24 relative border-t border-white/5" style={{ zIndex: 1 }}>
          <div className="container mx-auto px-6 max-w-7xl">
            <FadeIn className="mb-14">
              <h2 style={SYN} className="text-3xl md:text-4xl font-bold text-white mb-1">Our Team</h2>
              <p style={SYN_SM} className="text-[9px] text-white/20 mt-2">The People Behind The Work</p>
            </FadeIn>
            <StaggerContainer className={`grid gap-5 ${
              teamMembers.length === 1 ? "grid-cols-1 max-w-xs" :
              teamMembers.length === 2 ? "grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto" :
              teamMembers.length === 3 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" :
              "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            }`}>
              {teamMembers.map((member: any) => (
                <StaggerItem key={member.id ?? member.name}>
                  <GlassCard className="overflow-hidden group">
                    {member.imageUrl && (
                      <div className="aspect-[3/4] overflow-hidden relative">
                        <img src={member.imageUrl} alt={member.name}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0" style={{ background: "linear-gradient(to top,rgba(5,5,5,0.92) 0%,rgba(5,5,5,0.1) 55%,transparent 100%)" }} />
                      </div>
                    )}
                    <div className={`p-6 ${member.imageUrl ? "-mt-10 relative z-10" : ""}`}>
                      {!member.imageUrl && (
                        <div className="w-14 h-14 rounded-full bg-white/5 border border-white/8 flex items-center justify-center mb-4">
                          <User2 className="w-6 h-6 text-white/20" />
                        </div>
                      )}
                      <h3 style={SYN} className="font-bold text-sm text-white mb-1">{member.name}</h3>
                      <p style={SYN_SM} className="text-[9px] text-white/30 mb-3">{member.role}</p>
                      {member.bio && <p style={OTF} className="text-xs text-white/20 leading-relaxed">{member.bio}</p>}
                    </div>
                  </GlassCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* ── SHOWREEL ──────────────────────────────────── */}
      {(embedUrl || directVideo) && (
        <section className="py-24 relative border-t border-white/5" style={{ zIndex: 1 }}>
          <div className="container mx-auto px-6 max-w-7xl">
            <FadeIn className="mb-10 text-center">
              <span style={SYN_SM} className="text-[9px] text-white/25 mb-3 block">Showreel</span>
              <h2 style={SYN} className="text-3xl md:text-4xl font-bold text-white">Our Work</h2>
            </FadeIn>
            <FadeIn delay={0.15}>
              <div className="relative aspect-video overflow-hidden"
                style={{ borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)", boxShadow: "0 40px 80px rgba(0,0,0,0.7)" }}>
                {embedUrl ? <iframe src={embedUrl} className="w-full h-full" title="Showreel" allowFullScreen />
                  : <video src={directVideo!} controls className="w-full h-full object-cover" />}
              </div>
            </FadeIn>
          </div>
        </section>
      )}

      {/* ── CLIENT VOICES — ALL approved reviews ─────── */}
      <section className="py-24 relative border-t border-white/5" style={{ zIndex: 1 }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <FadeIn className="text-center mb-12">
            <Quote className="w-10 h-10 text-white/8 mx-auto mb-4" />
            <h2 style={SYN} className="text-2xl md:text-3xl font-bold text-white">Client Voices</h2>
          </FadeIn>
          {reviews.length > 0 ? (
            <>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {reviews.map((r: any) => (
                  <StaggerItem key={r.id}>
                    <GlassCard className="p-6 h-full flex flex-col">
                      <p style={OTF} className="text-sm italic text-white/30 leading-relaxed flex-1 mb-6">"{r.text}"</p>
                      <div className="flex items-center justify-between pt-4 border-t border-white/6">
                        <div>
                          <p style={SYN} className="text-[10px] font-bold text-white uppercase">– {r.name}</p>
                          {r.service && <p style={OTF} className="text-[10px] text-primary/70 mt-0.5">{r.service}</p>}
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(s => <Star key={s} className={`w-3 h-3 ${s <= r.rating ? "text-primary fill-primary" : "text-white/10"}`} />)}
                        </div>
                      </div>
                    </GlassCard>
                  </StaggerItem>
                ))}
              </StaggerContainer>
              <FadeIn className="text-center mt-10">
                <button onClick={() => setReviewModalOpen(true)} style={SYN}
                  className="border border-white/10 text-white/25 hover:border-white/30 hover:text-white text-[9px] font-bold tracking-widest px-8 py-3 flex items-center gap-2 mx-auto transition-all">
                  <MessageSquarePlus className="w-4 h-4" /> WRITE A REVIEW
                </button>
              </FadeIn>
            </>
          ) : (
            <FadeIn className="text-center py-16">
              <p style={OTF} className="text-white/20 text-sm mb-6">Be the first to share your experience.</p>
              <button onClick={() => setReviewModalOpen(true)} style={SYN}
                className="border border-white/10 text-white/25 hover:border-white/30 hover:text-white text-[9px] font-bold tracking-widest px-8 py-3 inline-flex items-center gap-2 transition-all">
                <MessageSquarePlus className="w-4 h-4" /> WRITE A REVIEW
              </button>
            </FadeIn>
          )}
        </div>
      </section>

      {/* ── CONTACT ───────────────────────────────────── */}
      <section id="contact" className="py-32 relative border-t border-white/5" style={{ zIndex: 1 }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="max-w-xl mx-auto text-center">
            <FadeIn>
              <div className="w-px h-16 bg-gradient-to-b from-transparent via-white/15 to-transparent mx-auto mb-10" />
              <h2 style={SYN} className="text-4xl md:text-6xl font-bold text-white leading-none mb-8">
                Start a<br /><span style={{ color: "rgba(255,255,255,0.18)" }}>Project.</span>
              </h2>
              <p style={OTF} className="text-white/25 text-sm mb-10 leading-relaxed max-w-sm mx-auto">
                Let's transform your vision into reality. Reach out for a free consultation.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button onClick={() => openModal()} style={SYN}
                  className="bg-white text-black px-10 py-4 text-[9px] font-bold tracking-widest hover:bg-white/90 transition-colors">
                  GET STARTED
                </button>
                {contact.email && (
                  <a href={`mailto:${contact.email}`} style={SYN}
                    className="border border-white/10 text-white/25 px-10 py-4 text-[9px] font-bold tracking-widest hover:border-white/25 hover:text-white/50 transition-all">
                    EMAIL US
                  </a>
                )}
              </div>
              {(contact.email || contact.phone) && (
                <div className="mt-8 pt-8 border-t border-white/6 flex flex-wrap items-center justify-center gap-6">
                  {contact.email && <a href={`mailto:${contact.email}`} style={OTF} className="text-white/15 hover:text-white/35 text-xs transition-colors">{contact.email}</a>}
                  {contact.phone && <a href={`tel:${contact.phone}`} style={OTF} className="text-white/15 hover:text-white/35 text-xs transition-colors">{contact.phone}</a>}
                </div>
              )}
            </FadeIn>
          </div>
        </div>
      </section>

      <ReviewModal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} />
    </div>
  );
}
