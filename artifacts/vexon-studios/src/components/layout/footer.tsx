import { Link } from "wouter";
import { Instagram, Facebook, Mail, Phone, MapPin, MessageCircle, Twitter } from "lucide-react";
import { useBranding } from "@/context/branding-context";

const SYN: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.15em" };
const SYN_SM: React.CSSProperties = { fontFamily: "'Syncopate', sans-serif", textTransform: "uppercase" as const, letterSpacing: "0.25em" };
const OTF: React.CSSProperties = { fontFamily: "'Outfit', sans-serif" };

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.88a8.28 8.28 0 0 0 4.83 1.54V6.97a4.83 4.83 0 0 1-1.07-.28z" />
    </svg>
  );
}

export default function Footer() {
  const { branding, contact } = useBranding();

  const socials = [
    { key: "instagram", icon: <Instagram className="w-4 h-4" />, href: contact.instagram, label: "Instagram" },
    { key: "facebook", icon: <Facebook className="w-4 h-4" />, href: contact.facebook, label: "Facebook" },
    { key: "tiktok", icon: <TikTokIcon />, href: contact.tiktok, label: "TikTok" },
    { key: "whatsapp", icon: <MessageCircle className="w-4 h-4" />, href: contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}` : undefined, label: "WhatsApp" },
  ].filter(s => s.href);

  return (
    <footer className="relative border-t border-white/5" style={{ background: "#050505" }}>
      {/* Main footer row */}
      <div className="container mx-auto px-6 max-w-7xl py-16">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-12">

          {/* Brand block */}
          <div className="shrink-0">
            <Link href="/" className="inline-block mb-4">
              {branding.logoUrl ? (
                <img src={branding.logoUrl} alt={branding.siteName ?? "Vexon Studios"} className="h-7 w-auto object-contain" />
              ) : (
                <span style={SYN} className="font-bold text-[13px] text-white tracking-[0.2em]">
                  VEXON <span className="text-white/25">STUDIO</span>
                </span>
              )}
            </Link>
            <p style={OTF} className="text-white/20 text-sm leading-relaxed max-w-[220px] mb-6">
              Premium creative studio. Photography, video, design & digital.
            </p>
            {/* Social icons */}
            {socials.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                {socials.map(s => (
                  <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                    className="w-9 h-9 border border-white/8 flex items-center justify-center text-white/20 hover:text-white hover:border-white/30 transition-all duration-200">
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Nav links */}
          <div className="flex flex-col gap-3">
            <span style={SYN_SM} className="text-[8px] text-white/15 mb-2">Navigate</span>
            {[
              { label: "Studio", href: "/" },
              { label: "Photography", href: "/photography" },
              { label: "Products", href: "/products" },
            ].map(item => (
              <Link key={item.href} href={item.href} style={OTF}
                className="text-white/25 hover:text-white text-sm transition-colors duration-200">
                {item.label}
              </Link>
            ))}
          </div>

          {/* Services */}
          <div className="flex flex-col gap-3">
            <span style={SYN_SM} className="text-[8px] text-white/15 mb-2">Services</span>
            {["Photography", "Videography", "Web Design", "Printing"].map(s => (
              <span key={s} style={OTF} className="text-white/20 text-sm">{s}</span>
            ))}
          </div>

          {/* Contact block */}
          <div className="flex flex-col gap-4">
            <span style={SYN_SM} className="text-[8px] text-white/15 mb-2">Contact</span>
            {contact.email && (
              <a href={`mailto:${contact.email}`}
                className="flex items-center gap-3 text-white/25 hover:text-white transition-colors text-sm group">
                <Mail className="w-3.5 h-3.5 shrink-0 text-white/15 group-hover:text-white/50 transition-colors" />
                <span style={OTF}>{contact.email}</span>
              </a>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone}`}
                className="flex items-center gap-3 text-white/25 hover:text-white transition-colors text-sm group">
                <Phone className="w-3.5 h-3.5 shrink-0 text-white/15 group-hover:text-white/50 transition-colors" />
                <span style={OTF}>{contact.phone}</span>
              </a>
            )}
            {contact.address && (
              <div className="flex items-start gap-3 text-white/20 text-sm">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-white/15 mt-0.5" />
                <span style={OTF}>{contact.address}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5">
        <div className="container mx-auto px-6 max-w-7xl py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p style={OTF} className="text-[11px] text-white/12">
            &copy; {new Date().getFullYear()} {branding.siteName ?? "Vexon Studios"}. All rights reserved.
          </p>
          <div className="flex gap-5 text-[11px] text-white/12" style={OTF}>
            <span className="cursor-default hover:text-white/25 transition-colors">Privacy Policy</span>
            <span className="cursor-default hover:text-white/25 transition-colors">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
