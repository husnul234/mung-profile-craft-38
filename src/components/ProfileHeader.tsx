
import React, { useState, useRef, useEffect } from 'react';
import { Youtube, Facebook, Instagram, MessageCircle, ShoppingBag, AtSign, Moon, Sun, Github } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';

interface ProfileHeaderProps {
  name: string;
  title: string;
  avatarUrl: string;
}

export function ProfileHeader({ name, title, avatarUrl }: ProfileHeaderProps) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [clickCount, setClickCount] = useState(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const toggleTheme = () => {
    const cycle: Record<string, string> = { 'dark-blue': 'light-clean', 'light-clean': 'dark-grey', 'dark-grey': 'dark-blue' };
    setTheme((cycle[theme] || 'dark-blue') as any);
  };

  const isLight = theme === 'light-clean';

  const socialLinks = [
    { href: 'https://wa.me/6288228511309', icon: MessageCircle, label: 'WhatsApp' },
    { href: 'https://github.com/husnul234', icon: Github, label: 'GitHub' },
    { href: 'https://www.youtube.com/@miztergood4473', icon: Youtube, label: 'YouTube' },
    { href: 'https://www.facebook.com/husnul.khuluq.77', icon: Facebook, label: 'Facebook' },
    { href: 'https://www.instagram.com/pakhusnul.id/', icon: Instagram, label: 'Instagram' },
    { href: 'https://www.threads.com/@pakhusnul.id', icon: AtSign, label: 'Threads' },
    { href: 'https://lynk.id/digiproshop', icon: ShoppingBag, label: 'Toko Online' },
  ];

  return (
    <div className="relative flex flex-col items-center mb-5 animate-fade-in">
      {/* Dark mode toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-0 right-0 w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.1] transition-all duration-200"
        aria-label="Toggle theme"
      >
        {theme === 'dark-grey' ? <Moon className="w-3.5 h-3.5 text-slate-400" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
      </button>

      {/* Avatar */}
      <div className="relative mb-4">
        <div 
          className="w-24 h-24 rounded-full border border-white/10 overflow-hidden cursor-pointer select-none shadow-lg"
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
      <h1 className={`text-2xl font-bold mb-1 tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>{name}</h1>
      <p className={`text-center text-sm mb-3 leading-tight ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{title}</p>

      {/* Bio description */}
      <p className={`text-center text-sm mb-4 leading-relaxed max-w-[340px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
        Helping individuals and businesses leverage the power of No-Code tools and Artificial Intelligence to build faster, smarter, and more efficiently.
      </p>

      {/* Available badge */}
      <div className="flex items-center gap-1.5 mb-4 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
        <div className="w-2 h-2 rounded-full bg-emerald-400" />
        <span className="text-[10px] text-emerald-400 font-medium">Available for projects</span>
      </div>
      
      {/* Social Media Icons */}
      <div className="flex items-center justify-center gap-2 mb-1">
        {socialLinks.map(({ href, icon: Icon, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-white/[0.03] hover:bg-white/[0.1] border border-white/[0.06] hover:border-white/[0.15] flex items-center justify-center transition-all duration-200"
            aria-label={label}
          >
            <Icon className="w-4 h-4 text-white/40 hover:text-white/90 transition-colors" />
          </a>
        ))}
      </div>
    </div>
  );
}

export default ProfileHeader;
