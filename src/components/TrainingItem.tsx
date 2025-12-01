
import React, { useState } from 'react';
import { Lock, Check } from 'lucide-react';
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
  const handleClick = () => {
    // Direct access without password protection for Workshop and non-locked items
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
  
  // Show unlocked icon for Workshop and non-locked items
  const showUnlocked = title === "Workshop offline Optimalisasi AI untuk Pembelajaran" || !isLocked;
  
  return <>
      <div className="flex items-center justify-between bg-blue-dark bg-opacity-50 rounded-lg p-3 mb-2 cursor-pointer hover:bg-opacity-70 transition-all duration-200 transform hover:-translate-y-0.5" onClick={handleClick}>
        <div className="flex items-center">
          {icon}
          <span className="ml-3 text-white">{title}</span>
        </div>
        {showUnlocked ? <div className="w-5 h-5 bg-yellow-400 rounded-sm flex items-center justify-center">
            <Check className="w-3 h-3 text-gray-800" />
          </div> : <Lock className="w-5 h-5 text-yellow-400" />}
      </div>

      {showPasswordPrompt && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-blue-dark p-6 rounded-xl w-full max-w-md mx-4">
            <h3 className="text-xl font-semibold mb-4 text-white">Masukkan Kata Sandi</h3>
            <form onSubmit={handlePasswordSubmit}>
              <input type="password" value={inputPassword} onChange={e => {
            setInputPassword(e.target.value);
            if (error) setError(false);
          }} placeholder="Kata sandi" className={`w-full p-3 rounded bg-blue-darkest text-white outline-none border ${error ? 'border-red-500' : 'border-blue-300'}`} autoFocus />
              {error && <p className="text-red-500 mt-2 text-sm">Kata sandi salah</p>}
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowPasswordPrompt(false)} className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded text-white bg-[#0f1b47]">
                  Lanjutkan
                </button>
              </div>
            </form>
          </div>
        </div>}
    </>;
});
export default TrainingItem;
