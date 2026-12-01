import { Link } from "@tanstack/react-router";
import { FaExternalLinkAlt, FaShieldAlt } from "react-icons/fa";
import logoImg from "../../assets/new-logo.webp";

// Admin console chrome. The public site header/nav/footer are suppressed on
// /Admin (see src/routes/__root.jsx), so this stands alone: brand on the left,
// escape hatches to the website and SSF OneOffice on the right.
export default function AdminTopBar({ children }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#EAF0F6] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-3 py-2.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logoImg} alt="Swastik Srijan Foundation" className="h-9 w-9 object-contain" />
          <span className="leading-tight">
            <span className="block text-sm font-black text-[#12345A]">Swastik Srijan Foundation</span>
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#176447]">
              <FaShieldAlt className="text-[9px]" /> Admin Console
            </span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          {children}
          <a href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-black text-zinc-700 hover:bg-zinc-50">
            Website <FaExternalLinkAlt className="text-[9px]" />
          </a>
          <a href="/ims" className="inline-flex items-center gap-1.5 rounded-xl bg-[#176447] px-3 py-2 text-xs font-black text-white">
            SSF OneOffice (IMS) <FaExternalLinkAlt className="text-[9px]" />
          </a>
          <a href="/ims/registers" className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7A814] px-3 py-2 text-xs font-black text-[#12345A]">
            नियमावली <FaExternalLinkAlt className="text-[9px]" />
          </a>
        </div>
      </div>
    </header>
  );
}
