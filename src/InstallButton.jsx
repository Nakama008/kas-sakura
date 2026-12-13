import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';

export default function InstallButton({ compact = false, fullWidth = false }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      window.open('/SAKURA-KAS.apk', '_blank');
    }
  };

  return (
    <button
      onClick={handleInstall}
      type="button"
      className={`flex items-center justify-center gap-2 font-black bg-[#ff5fa2] hover:bg-[#ff79b0] text-black transition cursor-pointer shadow-[0_0_15px_rgba(255,95,162,0.45)] ${
        fullWidth
          ? 'w-full text-xs py-2.5 px-3 rounded-2xl'
          : compact
          ? 'text-xs px-3 py-2 rounded-xl'
          : 'text-xs px-4 py-2.5 rounded-xl'
      }`}
    >
      <Download className="w-4 h-4 shrink-0" />
      <span>{compact ? 'APK' : 'Unduh APK'}</span>
    </button>
  );
}