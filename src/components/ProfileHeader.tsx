
import React, { useState, useRef, useEffect } from 'react';
import { Youtube, Facebook, Instagram, MessageCircle, ShoppingBag, AtSign } from 'lucide-react';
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
    
    // Clear existing timer
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }
    
    // Set new timer to reset count after 500ms
    clickTimerRef.current = setTimeout(() => {
      setClickCount(0);
    }, 500);
  };

  useEffect(() => {
    if (clickCount === 3) {
      navigate('/admin/login');
      setClickCount(0);
    }
  }, [clickCount, navigate]);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center mb-3 animate-fade-in">
      {/* Avatar - Compact */}
      <div className="relative mb-2">
        <div 
          className="w-20 h-20 rounded-full border border-white/20 overflow-hidden cursor-pointer select-none"
          onClick={handleAvatarClick}
        >
          <img
            src={avatarUrl || "/placeholder.svg"}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Name and title - Compact */}
      <h1 className="text-xl font-semibold text-white mb-0.5">{name}</h1>
      <p className="text-white/70 text-center text-sm mb-3 leading-tight">{title}</p>
      
      {/* Social Media Icons - Compact */}
      <div className="flex items-center justify-center gap-2 mb-2">
        {/* WhatsApp */}
        <a
          href="https://wa.me/6288228511309"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200"
          aria-label="WhatsApp"
        >
          <MessageCircle className="w-4 h-4 text-white/70" />
        </a>

        {/* YouTube */}
        <a
          href="https://www.youtube.com/@miztergood4473"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200"
          aria-label="YouTube"
        >
          <Youtube className="w-4 h-4 text-white/70" />
        </a>

        {/* Facebook */}
        <a
          href="https://www.facebook.com/husnul.khuluq.77"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200"
          aria-label="Facebook"
        >
          <Facebook className="w-4 h-4 text-white/70" />
        </a>

        {/* Instagram */}
        <a
          href="https://www.instagram.com/pakhusnul.id/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200"
          aria-label="Instagram"
        >
          <Instagram className="w-4 h-4 text-white/70" />
        </a>

        {/* Threads */}
        <a
          href="https://www.threads.com/@pakhusnul.id"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200"
          aria-label="Threads"
        >
          <AtSign className="w-4 h-4 text-white/70" />
        </a>

        {/* Store/Shop */}
        <a
          href="https://lynk.id/digiproshop"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-200"
          aria-label="Toko Online"
        >
          <ShoppingBag className="w-4 h-4 text-white/70" />
        </a>
      </div>
    </div>
  );
}

export default ProfileHeader;
