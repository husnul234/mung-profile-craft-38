
import React, { useState, useRef, useEffect } from 'react';
import { Youtube, Facebook, Instagram, MessageCircle, ShoppingBag, AtSign, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ProfileHeaderProps {
  name: string;
  title: string;
  avatarUrl: string;
}

export function ProfileHeader({ name, title, avatarUrl }: ProfileHeaderProps) {
  const navigate = useNavigate();
  const [clickCount, setClickCount] = useState(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleAvatarClick = () => {
    setClickCount(prev => prev + 1);
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => setClickCount(0), 500);
  };

  useEffect(() => {
    if (clickCount === 3) {
      navigate('/admin/login');
      setClickCount(0);
    }
  }, [clickCount, navigate]);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col items-center mb-4 animate-fade-in">
      {/* Avatar */}
      <div className="relative mb-3">
        <div 
          className="w-24 h-24 rounded-full border-2 border-white/20 overflow-hidden cursor-pointer select-none shadow-lg"
          onClick={handleAvatarClick}
        >
          <img
            src={avatarUrl || "/placeholder.svg"}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Name and title */}
      <h1 className="text-xl font-bold text-white mb-1">{name}</h1>
      <p className="text-white/60 text-center text-sm mb-2 leading-tight">{title}</p>

      {/* Bio description */}
      <p className="text-white/40 text-center text-xs mb-3 leading-relaxed max-w-[300px]">
        Helping individuals and businesses leverage the power of No-Code tools and Artificial Intelligence to build faster, smarter, and more efficiently.
      </p>

      {/* Available badge */}
      <div className="flex items-center gap-1.5 mb-3 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[10px] text-emerald-400 font-medium">Available for projects</span>
      </div>
      
      {/* Social Media Icons */}
      <div className="flex items-center justify-center gap-2 mb-1">
        <a href="https://wa.me/6288228511309" target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200" aria-label="WhatsApp">
          <MessageCircle className="w-4 h-4 text-white/70" />
        </a>
        <a href="https://www.youtube.com/@miztergood4473" target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200" aria-label="YouTube">
          <Youtube className="w-4 h-4 text-white/70" />
        </a>
        <a href="https://www.facebook.com/husnul.khuluq.77" target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200" aria-label="Facebook">
          <Facebook className="w-4 h-4 text-white/70" />
        </a>
        <a href="https://www.instagram.com/pakhusnul.id/" target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200" aria-label="Instagram">
          <Instagram className="w-4 h-4 text-white/70" />
        </a>
        <a href="https://www.threads.com/@pakhusnul.id" target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200" aria-label="Threads">
          <AtSign className="w-4 h-4 text-white/70" />
        </a>
        <a href="https://lynk.id/digiproshop" target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200" aria-label="Toko Online">
          <ShoppingBag className="w-4 h-4 text-white/70" />
        </a>
      </div>
    </div>
  );
}

export default ProfileHeader;
