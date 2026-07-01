import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useBookingModal } from "@/context/booking-context";
import { useBranding } from "@/context/branding-context";

const SYN: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.15em" };

export default function Navbar() {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openModal } = useBookingModal();
  const { branding } = useBranding();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => { setMobileMenuOpen(false); }, [location]);

  const navLinks = [
    { href: "/", label: "Studio" },
    { href: "/photography", label: "Photography" },
    { href: "/products", label: "Products" },
  ];

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
      isScrolled
        ? "border-b border-white/5 py-3"
        : "py-5 border-b border-transparent",
      "bg-[#050505]/80 backdrop-blur-md"
    )}>
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="shrink-0">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={branding.siteName ?? "Vexon Studios"} className="h-7 w-auto object-contain" />
            ) : (
              <span style={SYN} className="font-bold text-[13px] text-white tracking-[0.2em]">
                VEXON <span className="text-white/30">STUDIO</span>
              </span>
            )}
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(({ href, label }) => (
              <Link key={href} href={href}
                className={cn(
                  "relative text-[10px] font-bold tracking-[0.2em] transition-colors duration-200 group",
                  location === href ? "text-white" : "text-white/30 hover:text-white/70"
                )}
                style={SYN}>
                {label}
                <span className={cn(
                  "absolute -bottom-1 left-0 h-px bg-white transition-all duration-300",
                  location === href ? "w-full" : "w-0 group-hover:w-full"
                )} />
              </Link>
            ))}
            <button onClick={() => openModal()} style={SYN}
              className="border border-white/15 text-white/50 hover:border-white/40 hover:text-white text-[9px] font-bold tracking-[0.2em] px-6 py-2.5 transition-all duration-300">
              BOOK US
            </button>
          </nav>

          {/* Mobile hamburger */}
          <button className="md:hidden text-white/40 hover:text-white p-2 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full border-b border-white/5 py-8 px-6 flex flex-col gap-6 shadow-2xl"
          style={{ background: "rgba(5,5,5,0.97)", backdropFilter: "blur(20px)" }}>
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href} style={SYN}
              className={cn(
                "text-sm font-bold tracking-[0.18em] transition-colors",
                location === href ? "text-white" : "text-white/30 hover:text-white/70"
              )}>
              {label}
            </Link>
          ))}
          <button onClick={() => openModal()} style={SYN}
            className="w-full border border-white/15 text-white/40 hover:border-white/30 hover:text-white py-3.5 text-[9px] font-bold tracking-[0.2em] transition-all mt-2">
            BOOK US
          </button>
        </div>
      )}
    </header>
  );
}
