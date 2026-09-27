
import React from 'react';
import { useProfile } from '@/hooks/useProfile';

export function Footer() {
  const { data: profile } = useProfile();
  const name = profile?.name || 'Husnul Khuluq';

  return (
    <div className="mt-6 pb-6 space-y-2">
      <div className="text-center text-muted-foreground text-sm">
        © {new Date().getFullYear()} {name}. All rights reserved.
      </div>
      <div className="flex items-center justify-center gap-3">
        <a href="#" className="text-[10px] text-muted-foreground/60 hover:text-muted-foreground transition-colors">Privacy Policy</a>
        <span className="text-muted-foreground/40">•</span>
        <a href="#" className="text-[10px] text-muted-foreground/60 hover:text-muted-foreground transition-colors">Terms of Service</a>
      </div>
    </div>
  );
}

export default Footer;
