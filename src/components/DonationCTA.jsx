import { useState } from "react";

const RAZORPAY_PAGE = "https://pages.razorpay.com/pl_NCiTn7wnBOJFYG/view";
const PRESET_AMOUNTS = [100, 500, 1000, 2500, 5000];

function paymentUrl(amount) {
  return `${RAZORPAY_PAGE}?amount=${encodeURIComponent(amount)}`;
}

export default function DonationCTA({ compact = false, title = "Choose your contribution" }) {
  const [amount, setAmount] = useState("500");

  const customAmount = Number(amount);
  const validAmount = Number.isInteger(customAmount) && customAmount >= 1 && customAmount <= 1000000;

  return (
    <div className={compact ? "mt-5 rounded-2xl border border-[#DCE5EC] bg-[#F8FAFC] p-4" : "rounded-3xl border border-[#DCE5EC] bg-white p-6 shadow-sm"}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h4 className="font-bold text-[#12345A]">{title}</h4>
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#176447]">India • INR</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {PRESET_AMOUNTS.map((value) => (
          <a
            key={value}
            href={paymentUrl(value)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[#DCE5EC] bg-white px-2 py-3 text-center text-sm font-extrabold text-[#12345A] hover:border-[#176447] hover:bg-[#EAF5EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
            aria-label={`Donate ₹${value.toLocaleString("en-IN")} through Razorpay`}
          >
            ₹{value.toLocaleString("en-IN")}
          </a>
        ))}
      </div>
      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <label className="flex-1">
          <span className="mb-1 block text-xs font-semibold text-[#52616D]">Or enter your own amount (₹)</span>
          <input
            type="number"
            min="1"
            max="1000000"
            step="1"
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-[#12345A] outline-none focus:border-[#176447] focus:ring-2 focus:ring-[#176447]/15"
            aria-label="Custom donation amount in rupees"
          />
        </label>
        <a
          href={validAmount ? paymentUrl(customAmount) : undefined}
          onClick={(event) => { if (!validAmount) event.preventDefault(); }}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!validAmount}
          className={`sm:self-end rounded-xl px-6 py-3 text-center font-extrabold transition ${validAmount ? "bg-[#176447] text-white hover:bg-[#12345A]" : "pointer-events-none bg-slate-200 text-slate-500"}`}
        >
          Donate ₹{validAmount ? customAmount.toLocaleString("en-IN") : "—"} via Razorpay
        </a>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
        Secure hosted checkout. UPI and other methods appear if enabled on the Foundation's Razorpay account. Please verify the beneficiary name before paying.
      </p>
    </div>
  );
}
