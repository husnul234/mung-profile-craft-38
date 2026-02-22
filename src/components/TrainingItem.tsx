import React, { useState } from 'react';
import { Lock, Check } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface TrainingItemProps {
  title: string;
  icon: React.ReactNode;
  isLocked?: boolean;
  url?: string;
  password?: string;
}

export const TrainingItem = React.memo(({
  title,
  icon,
  isLocked = true,
  url = "#",
  password = ""
}: TrainingItemProps) => {
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [inputPassword, setInputPassword] = useState("");
  const [error, setError] = useState(false);
  const { trackClick } = useAnalytics();

  const handleClick = () => {
    trackClick('workshop_section', 'training_click', undefined, title);
    if (title === "Workshop offline Optimalisasi AI untuk Pembelajaran" || !isLocked) {
      if (url && url !== "#") {
        window.open(url, "_blank");
      }
    } else if (isLocked && password) {
      setShowPasswordPrompt(true);
    } else if (url) {
      window.open(url, "_blank");
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputPassword === password) {
      window.open(url, "_blank");
      setShowPasswordPrompt(false);
      setInputPassword("");
      setError(false);
    } else {
      setError(true);
    }
  };

  const showUnlocked = title === "Workshop offline Optimalisasi AI untuk Pembelajaran" || !isLocked;

  return (
    <>
      <div
        className="flex items-center justify-between bg-muted/50 rounded-lg p-2.5 cursor-pointer hover:bg-muted transition-all duration-200 border border-border"
        onClick={handleClick}
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-foreground/80 text-xs">{title}</span>
        </div>
        {showUnlocked ? (
          <div className="w-4 h-4 bg-primary/20 rounded flex items-center justify-center">
            <Check className="w-2.5 h-2.5 text-primary" />
          </div>
        ) : (
          <Lock className="w-4 h-4 text-muted-foreground/50" />
        )}
      </div>

      {showPasswordPrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-card p-6 rounded-xl w-full max-w-md mx-4 border border-border shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-foreground">Masukkan Kata Sandi</h3>
            <form onSubmit={handlePasswordSubmit}>
              <input
                type="password"
                value={inputPassword}
                onChange={e => {
                  setInputPassword(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="Kata sandi"
                className={`w-full p-3 rounded bg-muted text-foreground outline-none border ${error ? 'border-destructive' : 'border-border'}`}
                autoFocus
              />
              {error && <p className="text-destructive mt-2 text-sm">Kata sandi salah</p>}
              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowPasswordPrompt(false)}
                  className="px-4 py-2 rounded bg-muted text-foreground hover:bg-muted/80"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Lanjutkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
});

export default TrainingItem;
