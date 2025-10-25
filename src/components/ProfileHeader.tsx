
import React from 'react';
import { Youtube, Facebook, Instagram, MessageCircle, ShoppingBag, AtSign } from 'lucide-react';

interface ProfileHeaderProps {
  name: string;
  title: string;
  avatarUrl: string;
}

export function ProfileHeader({ name, title, avatarUrl }: ProfileHeaderProps) {
  return (
    <div className="flex flex-col items-center mb-6 animate-fade-in">
      {/* Avatar with glow effect */}
      <div className="relative mb-3">
        <div className="absolute inset-0 rounded-full bg-blue-400 bg-opacity-20 blur-md"></div>
        <div className="w-28 h-28 rounded-full border-2 border-blue-400/30 overflow-hidden relative z-10">
          <img
            src={avatarUrl || "/placeholder.svg"}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Name and title */}
      <h1 className="text-3xl font-bold text-white mb-1">{name}</h1>
      <p className="text-white text-opacity-90 text-center mb-4">{title}</p>
      
      {/* Social Media Icons - Monochrome style */}
      <div className="flex items-center justify-center gap-3 mb-4">
        {/* WhatsApp */}
        <a
          href="https://wa.me/6288228511309"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110"
          aria-label="WhatsApp"
        >
          <MessageCircle className="w-5 h-5 text-white/80" />
        </a>

        {/* YouTube */}
        <a
          href="https://www.youtube.com/@husnulkhuluq60"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110"
          aria-label="YouTube"
        >
          <Youtube className="w-5 h-5 text-white/80" />
        </a>

        {/* Facebook */}
        <a
          href="https://www.facebook.com/husnul.khuluq.77"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110"
          aria-label="Facebook"
        >
          <Facebook className="w-5 h-5 text-white/80" />
        </a>

        {/* Instagram */}
        <a
          href="https://www.instagram.com/husnul_khuluq/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110"
          aria-label="Instagram"
        >
          <Instagram className="w-5 h-5 text-white/80" />
        </a>

        {/* Threads */}
        <a
          href="https://www.threads.com/@pakhusnul.id"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110"
          aria-label="Threads"
        >
          <AtSign className="w-5 h-5 text-white/80" />
        </a>

        {/* Store/Shop */}
        <a
          href="https://lynk.id/digiproshop"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110"
          aria-label="Toko Online"
        >
          <ShoppingBag className="w-5 h-5 text-white/80" />
        </a>
      </div>
      
      {/* Divider line */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-blue-300/50 to-transparent my-3"></div>
    </div>
  );
}

export default ProfileHeader;
