import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/fade-in";
import { ExternalLink, Download, Package, Globe, Smartphone, Settings, Palette } from "lucide-react";
import { useBookingModal } from "@/context/booking-context";

const SYN: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.1em" };
const SYN_SM: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.25em" };
const OTF: React.CSSProperties = { fontFamily: "'Outfit', sans-serif" };
const GRID: React.CSSProperties = {
  backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)",
  backgroundSize: "50px 50px",
};

interface Product {
  id: string; title: string; description: string; imageUrl: string;
  category: "website" | "app" | "system" | "design" | "other";
  demoUrl: string; downloadUrl: string; actionType: "demo" | "download" | "both" | "none"; visible: boolean;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  website: <Globe className="w-4 h-4" />, app: <Smartphone className="w-4 h-4" />,
  system: <Settings className="w-4 h-4" />, design: <Palette className="w-4 h-4" />, other: <Package className="w-4 h-4" />,
};
const CATEGORY_LABELS: Record<string, string> = {
  website: "Website", app: "Mobile App", system: "System", design: "Design", other: "Product",
};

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

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { openModal } = useBookingModal();

  useEffect(() => {
    getDoc(doc(db, "site_content", "products")).then(snap => {
      if (snap.exists()) setProducts((snap.data().items ?? []).filter((p: Product) => p.visible !== false));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#050505] min-h-screen">
      <div className="fixed inset-0 pointer-events-none" style={{ ...GRID, zIndex: 0, opacity: 0.8 }} />

      {/* ── HERO ──────────────────────────────────────── */}
      <section className="relative pt-40 pb-24" style={{ zIndex: 1 }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <FadeIn>
            <span style={SYN_SM} className="text-[9px] text-white/20 block mb-6">Our Portfolio</span>
            <h1 style={{ ...SYN, fontSize: "clamp(2.5rem,7vw,6rem)", lineHeight: 0.95 }} className="font-bold text-white mb-6">
              Products<br /><span style={{ color: "rgba(255,255,255,0.2)" }}>& Work.</span>
            </h1>
            <div className="w-10 h-px bg-white/20 mb-8" />
            <p style={OTF} className="text-white/25 text-base max-w-md leading-relaxed">
              Sites, apps, and digital systems we've designed and built — crafted for performance and impact.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* ── PRODUCTS GRID ─────────────────────────────── */}
      <section className="pb-32 relative" style={{ zIndex: 1 }}>
        <div className="container mx-auto px-6 max-w-7xl">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map(i => (
                <div key={i} className="aspect-video animate-pulse" style={{ background: "rgba(20,20,20,0.3)", borderRadius: "20px" }} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-32 text-center border border-white/5" style={{ borderRadius: "20px" }}>
              <Package className="w-10 h-10 mx-auto mb-4 text-white/10" />
              <p style={SYN} className="text-white/20 text-sm mb-2">Products Coming Soon</p>
              <p style={OTF} className="text-white/15 text-sm">Great things are being built — check back shortly.</p>
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map(product => (
                <StaggerItem key={product.id}>
                  <GlassCard className="flex flex-col overflow-hidden group">
                    <div className="aspect-video relative overflow-hidden bg-black/20">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/10">
                          {CATEGORY_ICONS[product.category] || <Package className="w-8 h-8" />}
                        </div>
                      )}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                        style={{ background: "linear-gradient(to top,rgba(0,0,0,0.7) 0%,transparent 60%)" }} />
                    </div>
                    <div className="p-7 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-white/20">{CATEGORY_ICONS[product.category]}</span>
                        <span style={SYN_SM} className="text-[8px] text-white/20">
                          {CATEGORY_LABELS[product.category] ?? product.category}
                        </span>
                      </div>
                      <h3 style={SYN} className="font-bold text-sm text-white mb-3 group-hover:text-white/80 transition-colors">{product.title}</h3>
                      <p style={OTF} className="text-white/25 text-sm leading-relaxed flex-1 mb-6">{product.description}</p>
                      <div className="flex gap-3 flex-wrap">
                        {(product.actionType === "demo" || product.actionType === "both") && product.demoUrl && (
                          <a href={product.demoUrl} target="_blank" rel="noopener noreferrer" style={SYN}
                            className="flex items-center gap-2 border border-white/15 text-white/40 hover:border-white/35 hover:text-white text-[9px] font-bold tracking-widest px-5 py-2.5 transition-all duration-200">
                            <ExternalLink className="w-3.5 h-3.5" /> VIEW DEMO
                          </a>
                        )}
                        {(product.actionType === "download" || product.actionType === "both") && product.downloadUrl && (
                          <a href={product.downloadUrl} target="_blank" rel="noopener noreferrer" download style={SYN}
                            className="flex items-center gap-2 border border-white/8 text-white/20 hover:border-white/20 hover:text-white/40 text-[9px] font-bold tracking-widest px-5 py-2.5 transition-all duration-200">
                            <Download className="w-3.5 h-3.5" /> DOWNLOAD
                          </a>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────── */}
      <section className="py-24 border-t border-white/5 relative" style={{ zIndex: 1 }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="max-w-lg mx-auto text-center">
            <FadeIn>
              <div className="w-px h-12 bg-gradient-to-b from-transparent via-white/12 to-transparent mx-auto mb-10" />
              <h2 style={SYN} className="text-3xl md:text-4xl font-bold text-white mb-6 leading-none">
                Have a Project<br /><span style={{ color: "rgba(255,255,255,0.2)" }}>in Mind?</span>
              </h2>
              <p style={OTF} className="text-white/25 max-w-sm mx-auto mb-10 text-sm leading-relaxed">
                We build custom digital products, sites, and systems tailored to your vision.
              </p>
              <button onClick={() => openModal()} style={SYN}
                className="bg-white text-black px-10 py-4 text-[9px] font-bold tracking-widest hover:bg-white/90 transition-colors">
                START A PROJECT
              </button>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
}
