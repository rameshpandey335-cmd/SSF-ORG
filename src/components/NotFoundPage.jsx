import { useEffect } from "react";
import { Link } from "@tanstack/react-router";

const links = [
  { to: "/", label: "Home" },
  { to: "/NGO-in-Rewa", label: "NGO in Rewa" },
  { to: "/NGO-in-Madhya-Pradesh", label: "NGO in Madhya Pradesh" },
  { to: "/Contact", label: "Contact" },
];

export default function NotFoundPage() {
  useEffect(() => {
    document.title = "Page Not Found | Swastik Srijan Foundation";
    let tag = document.querySelector('meta[name="robots"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "robots");
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", "noindex,follow");
  }, []);

  return (
    <main className="min-h-screen bg-[#0B1220] px-6 pb-24 pt-32 text-white">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold tracking-[0.3em] text-[#F7A814]">404</p>
        <h1 className="mt-4 font-serif text-4xl font-bold sm:text-5xl">This page does not exist</h1>
        <p className="mt-4 text-white/70">
          The address may be old or mistyped. These are the usual starting points.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold hover:bg-white/10"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
