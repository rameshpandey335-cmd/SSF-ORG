import React from "react";
import { FaHeart, FaBolt, FaLock, FaFileAlt, FaHandshake } from "react-icons/fa";

export default function EliteDonationCard() {
  const handleDonate = (method) => {
    try {
      const event = {
        event: "donation_click",
        method,
        timestamp: new Date().toISOString()
      };
      console.log("Donation click:", event);
      if (window && window.dataLayer && typeof window.dataLayer.push === "function") {
        window.dataLayer.push(event);
      }
    } catch (e) {
      console.warn("Donation analytics error", e);
    }
  };

  return (
    <div className="w-full">
      <div className="mx-auto max-w-5xl rounded-[2rem] bg-gradient-to-br from-[#12345A] via-[#12345A] to-[#12345A] border border-white/10 p-6 md:p-9 shadow-2xl">
        <div className="text-center space-y-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-200 ring-1 ring-inset ring-emerald-300/25">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300"></span>
              Make a Difference
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-serif font-bold text-white">
              Support Our <span className="text-[#E5B84B]">Mission</span>
            </h2>
            <p className="mt-3 text-zinc-300 max-w-3xl mx-auto text-sm md:text-base leading-relaxed">
              Your contribution can help create lasting change in education, health, women empowerment and community development.
            </p>
            <p className="mt-2 text-zinc-400 text-sm font-hindi">
              आपका सहयोग शिक्षा, स्वास्थ्य, महिला सशक्तिकरण और सामुदायिक विकास में स्थायी बदलाव ला सकता है।
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5">
            <span className="text-[11px] font-bold bg-white/5 border border-white/10 text-zinc-200 px-3.5 py-1.5 rounded-full">80G Status Pending*</span>
            <span className="text-[11px] font-bold bg-white/5 border border-white/10 text-zinc-200 px-3.5 py-1.5 rounded-full">12AB Registered</span>
            <span className="text-[11px] font-bold bg-white/5 border border-white/10 text-zinc-200 px-3.5 py-1.5 rounded-full">CSR-1</span>
            <span className="text-[11px] font-bold bg-white/5 border border-white/10 text-zinc-200 px-3.5 py-1.5 rounded-full">Serving Since 2013</span>
          </div>

          <div className="grid md:grid-cols-2 gap-4 max-w-3xl mx-auto pt-2">
            <a
              href="https://zohosecurepay.in/checkout/yxvr3sa1-prwf19dxkza22/Donate-to-Swastik-Srijan-Foundation"
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => handleDonate("zoho")}
              aria-label="Donate via Zoho Payments"
              className="group w-full"
            >
              <div className="h-full flex items-center gap-4 justify-center px-6 py-4 rounded-2xl bg-[#176447] hover:bg-[#176447] text-white font-bold shadow-lg transition-all group-hover:-translate-y-0.5">
                <span className="text-2xl">❤️</span>
                <div className="text-left">
                  <div className="text-sm font-black uppercase tracking-wide">Donate via Zoho Payments</div>
                  <div className="text-xs text-white/90 mt-0.5">UPI • Cards • Net Banking</div>
                </div>
              </div>
            </a>

            <a
              href="https://pages.razorpay.com/pl_NCiTn7wnBOJFYG/view"
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => handleDonate("razorpay")}
              aria-label="Donate via Razorpay"
              className="group w-full"
            >
              <div className="h-full flex items-center gap-4 justify-center px-6 py-4 rounded-2xl bg-white text-[#12345A] border border-white hover:bg-zinc-100 font-bold shadow-lg transition-all group-hover:-translate-y-0.5">
                <span className="text-2xl">⚡</span>
                <div className="text-left">
                  <div className="text-sm font-black uppercase tracking-wide">Donate via Razorpay</div>
                  <div className="text-xs text-zinc-500 mt-0.5">UPI • GPay • PhonePe • Paytm</div>
                </div>
              </div>
            </a>
          </div>

          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 pt-2 text-[11px] text-slate-300">
            <li className="inline-flex items-center gap-1.5"><FaLock className="text-emerald-300" aria-hidden="true" /> Secure online payment</li>
            <li className="inline-flex items-center gap-1.5"><FaFileAlt className="text-emerald-300" aria-hidden="true" /> Donation receipt</li>
            <li className="inline-flex items-center gap-1.5"><FaHandshake className="text-emerald-300" aria-hidden="true" /> Transparent giving</li>
          </ul>

          <p className="mx-auto max-w-2xl text-[11px] leading-relaxed text-slate-400">
            *The Foundation's final 80G approval application is pending confirmation. Please verify current eligibility before claiming any deduction.
          </p>
        </div>
      </div>
    </div>
  );
}
