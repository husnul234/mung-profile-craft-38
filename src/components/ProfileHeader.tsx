
import React from 'react';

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
      
      {/* Divider line */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-blue-300/50 to-transparent my-3"></div>
    </div>
  );
}

export default ProfileHeader;
