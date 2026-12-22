import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Download, X, Smartphone, Share } from "lucide-react";

const isOfficePath = (path) =>
  path === "/Admin" || path === "/admin" || path === "/ims" || path.startsWith("/ims/");

const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches ||
  window.navigator.standalone === true;

export default function AppInstallPrompt() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [installAvailable, setInstallAvailable] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const office = isOfficePath(pathname);

  useEffect(() => {
    if (isStandalone()) return undefined;

    const dismissedKey = office ? "ssf-office-install-dismissed" : "ssf-app-install-dismissed";
    if (sessionStorage.getItem(dismissedKey) === "1") return undefined;

    const syncPrompt = () => {
      setInstallAvailable(Boolean(window.__ssfInstallPrompt));
      setVisible(true);
    };
    const onInstalled = () => {
      setVisible(false);
      setInstallAvailable(false);
    };

    window.addEventListener("ssf-install-available", syncPrompt);
    window.addEventListener("appinstalled", onInstalled);
    syncPrompt();

    // Show the install option even on browsers (such as iOS Safari) that do not
    // expose beforeinstallprompt; the help panel explains the manual steps.
    const timer = window.setTimeout(() => setVisible(true), 1800);
    return () => {
      window.removeEventListener("ssf-install-available", syncPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.clearTimeout(timer);
    };
  }, [office, pathname]);

  const dismiss = () => {
    sessionStorage.setItem(office ? "ssf-office-install-dismissed" : "ssf-app-install-dismissed", "1");
    setVisible(false);
    setShowHelp(false);
  };

  const install = async () => {
    const promptEvent = window.__ssfInstallPrompt;
    if (!promptEvent) {
      setShowHelp(true);
      return;
    }
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    window.__ssfInstallPrompt = null;
    setInstallAvailable(false);
    if (choice?.outcome === "accepted") setVisible(false);
    else setShowHelp(true);
  };

  if (!visible || isStandalone()) return null;

  return (
    <aside
      className="fixed bottom-24 right-3 z-[120] w-[min( calc(100vw - 24px), 360px)] rounded-2xl border border-[#dce4ec] bg-white p-4 text-[#26343D] shadow-2xl sm:bottom-6 sm:right-6"
      aria-label={office ? "Install SSF Office app" : "Install SSF app"}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#12345A] text-white">
          {showHelp ? <Smartphone size={21} /> : <Download size={21} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-sm text-[#12345A]">
            {office ? "Install SSF Office" : "Install SSF App"}
          </p>
          <p className="font-hindi mt-1 text-xs leading-5 text-slate-600">
            {office
              ? "संस्था का डिजिटल ऑफिस मोबाइल की होम स्क्रीन पर रखें।"
              : "संस्था की वेबसाइट और सेवाएँ मोबाइल ऐप की तरह इस्तेमाल करें।"}
          </p>
        </div>
        <button type="button" onClick={dismiss} aria-label="Close install prompt" className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <X size={17} />
        </button>
      </div>

      {showHelp ? (
        <div className="font-hindi mt-3 rounded-xl bg-[#f3f6f9] p-3 text-xs leading-6 text-slate-700">
          <p className="font-bold text-[#12345A]">मोबाइल में ऐप जोड़ने का तरीका</p>
          <p><strong>Android / Chrome:</strong> ऊपर ⋮ मेन्यू खोलें और “Install app” या “Add to Home screen” चुनें।</p>
          <p className="mt-1"><strong>iPhone / Safari:</strong> Share आइकन दबाएँ और “Add to Home Screen” चुनें।</p>
          <div className="mt-2 flex items-center gap-2 text-[#176447]"><Share size={14} /> ऐप इंस्टॉल करने के बाद होम स्क्रीन से खोलें।</div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2">
          <button type="button" onClick={install} className="flex-1 rounded-xl bg-[#176447] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#12543b]">
            <span className="font-hindi">{installAvailable ? "ऐप इंस्टॉल करें" : "इंस्टॉल करने का तरीका"}</span>
          </button>
          <button type="button" onClick={dismiss} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            बाद में
          </button>
        </div>
      )}
    </aside>
  );
}
