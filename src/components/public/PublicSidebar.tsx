import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Briefcase, ShoppingBag, GraduationCap, BookOpen, Bot, Video, Sparkles, AppWindow,
  FolderOpen, Users, Moon, Sun, Youtube, Facebook, Instagram, MessageCircle, AtSign, Github,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Utama',
    items: [
      { label: 'Beranda', icon: Home, path: '/' },
      { label: 'Portfolio', icon: Briefcase, path: '/portfolio' },
      { label: 'Produk Digital', icon: ShoppingBag, path: '/products' },
      { label: 'Kelas Online', icon: GraduationCap, path: '/kelas' },
    ],
  },
  {
    label: 'Sumber Belajar',
    items: [
      { label: 'Bank Prompt', icon: BookOpen, path: '/bank-prompt' },
      { label: 'Claude Skills', icon: Bot, path: '/claude-skills' },
      { label: 'Tutorial', icon: Video, path: '/tutorials' },
      { label: 'CustomGPT / Gems', icon: Sparkles, path: '/custom-gpts' },
      { label: 'Free Apps', icon: AppWindow, path: '/free-apps' },
      { label: 'GitHub Repos', icon: Github, path: '/github-repos' },
      { label: 'Others', icon: FolderOpen, path: '/other-resources' },
    ],
  },
];

const SOCIAL_LINKS = [
  { href: 'https://wa.me/6288228511309', icon: MessageCircle, label: 'WhatsApp' },
  { href: 'https://github.com/husnul234', icon: Github, label: 'GitHub' },
  { href: 'https://www.youtube.com/@miztergood4473', icon: Youtube, label: 'YouTube' },
  { href: 'https://www.facebook.com/husnul.khuluq.77', icon: Facebook, label: 'Facebook' },
  { href: 'https://www.instagram.com/pakhusnul.id/', icon: Instagram, label: 'Instagram' },
  { href: 'https://www.threads.com/@pakhusnul.id', icon: AtSign, label: 'Threads' },
  { href: 'https://lynk.id/digiproshop', icon: ShoppingBag, label: 'Toko Online' },
];

const AVATAR_URL = 'https://files.catbox.moe/zesag4.jpg';

export function PublicSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [clickCount, setClickCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAvatarClick = () => {
    setClickCount(prev => prev + 1);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setClickCount(0), 500);
  };

  useEffect(() => {
    if (clickCount === 3) {
      navigate('/admin/login');
      setClickCount(0);
    }
  }, [clickCount, navigate]);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const toggleTheme = () => {
    const cycle: Record<string, string> = {
      'dark-blue': 'light-clean',
      'light-clean': 'dark-grey',
      'dark-grey': 'dark-blue',
    };
    setTheme((cycle[theme] || 'dark-blue') as never);
  };

  return (
    <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 border-r border-border/60 bg-card/40">
      <div className="sticky top-0 flex h-screen w-full flex-col">
        {/* Profile */}
        <div className="flex flex-col items-center px-6 pt-8 pb-5 text-center">
          <button
            onClick={handleAvatarClick}
            className="w-20 h-20 rounded-full overflow-hidden border border-border/60 shadow-lg select-none"
            aria-label="Foto profil"
          >
            <img src={AVATAR_URL} alt="Husnul Khuluq" className="w-full h-full object-cover" />
          </button>
          <h2 className="mt-3 text-lg font-bold text-foreground">Husnul Khuluq</h2>
          <p className="mt-1 text-xs leading-snug text-muted-foreground">
            No-Code &amp; AI Builder | Custom GPT | EduTech &amp; Community Lead
          </p>
          <div className="mt-3 flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-[10px] font-medium text-primary">Available for projects</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
            {SOCIAL_LINKS.map(({ href, icon: Icon, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-8 h-8 rounded-full border border-border/60 bg-muted/40 flex items-center justify-center hover:bg-muted transition-colors"
              >
                <Icon className="w-3.5 h-3.5 text-muted-foreground" />
              </a>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
          {NAV_GROUPS.map(group => (
            <div key={group.label}>
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map(item => {
                  const active = location.pathname === item.path;
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        className={cn(
                          'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
                          active
                            ? 'bg-primary/15 text-primary font-semibold'
                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                        )}
                      >
                        <item.icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer actions */}
        <div className="border-t border-border/60 p-3 space-y-2">
          <button
            onClick={() => navigate('/member/login')}
            className="w-full flex items-center gap-2.5 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2.5 text-left hover:bg-primary/20 transition-colors"
          >
            <Users className="w-4 h-4 text-primary shrink-0" />
            <span className="text-sm font-semibold text-foreground">Member Area</span>
          </button>
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
          >
            {theme === 'light-clean'
              ? <Sun className="w-4 h-4 shrink-0" />
              : <Moon className="w-4 h-4 shrink-0" />}
            Ganti Tema
          </button>
        </div>
      </div>
    </aside>
  );
}

export default PublicSidebar;
