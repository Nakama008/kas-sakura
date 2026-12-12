import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';

export default function InstallButton({ compact = false }) {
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
      className={`flex items-center gap-1.5 font-black bg-[#ff5fa2] hover:bg-[#ff79b0] text-black rounded-xl transition cursor-pointer shadow-[0_0_15px_rgba(255,95,162,0.45)] ${
        compact ? 'text-xs px-3 py-2' : 'text-xs px-4 py-2.5'
      }`}
    >
      <Download className="w-3.5 h-3.5" />
      <span>{compact ? 'APK' : 'Pasang Aplikasi'}</span>
    </button>
  );
}