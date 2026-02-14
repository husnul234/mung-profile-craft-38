import React, { useState } from 'react';
import { FolderOpen, ChevronRight, Bot, BookOpen, Play, Gift, Layers } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { Skeleton } from './ui/skeleton';
import { useFreeResources } from '@/hooks/useFreeResources';

const tabs = [
  { key: 'all', label: 'All Resources' },
  { key: 'tools', label: 'Tools PM' },
  { key: 'free', label: 'Free Assets' },
  { key: 'tutorials', label: 'Tutorials' },
];

const iconColors: Record<string, string> = {
  tools: 'text-amber-400 bg-amber-400/10',
  free: 'text-emerald-400 bg-emerald-400/10',
  tutorials: 'text-blue-400 bg-blue-400/10',
};

const staticItems = [
  { title: 'Product Mgmt Kit', subtitle: 'Templates & Frameworks', icon: FolderOpen, category: 'tools', link: '#' },
  { title: 'Bank Prompt AI', subtitle: 'Collection of 500+ prompts', icon: Bot, category: 'tools', link: '#' },
  { title: 'Custom GPT Guide', subtitle: 'Video tutorial series', icon: BookOpen, category: 'tutorials', link: '#' },
  { title: 'Learning Apps', subtitle: 'Educational tools list', icon: Layers, category: 'tutorials', link: '#' },
];

export const CompactResourcesCard = React.memo(() => {
  const { data: resources, isLoading } = useFreeResources();
  const [activeTab, setActiveTab] = useState('all');

  if (isLoading) {
    return (
      <BentoCard size="full" variant="default">
        <Skeleton className="w-full h-40" />
      </BentoCard>
    );
  }

  const freeItems = (resources || []).map(r => ({
    title: r.title,
    subtitle: 'Free resource',
    icon: Gift,
    category: 'free' as string,
    link: r.link,
  }));

  const allItems = [...staticItems, ...freeItems];
  const filteredItems = activeTab === 'all' ? allItems : allItems.filter(i => i.category === activeTab);

  return (
    <BentoCard size="full" variant="default">
      {/* Header */}
      <h3 className="text-sm font-bold text-white mb-3">Curated Resources</h3>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto hide-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/[0.03] text-slate-400 border border-white/[0.06] hover:text-white/70 hover:bg-white/[0.06]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Items list */}
      <div className="space-y-1">
        {filteredItems.slice(0, 6).map((item, index) => {
          const Icon = item.icon;
          const colorClass = iconColors[item.category] || 'text-slate-400 bg-white/[0.05]';
          const [textColor, bgColor] = colorClass.split(' ');
          return (
            <a
              key={index}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-all duration-200 group"
            >
              <div className={`w-9 h-9 rounded-xl ${bgColor} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${textColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white/90 truncate group-hover:text-white transition-colors">{item.title}</p>
                <p className="text-[10px] text-slate-500 truncate">{item.subtitle}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/15 group-hover:text-white/40 flex-shrink-0 transition-colors" />
            </a>
          );
        })}
      </div>
    </BentoCard>
  );
});

CompactResourcesCard.displayName = 'CompactResourcesCard';
export default CompactResourcesCard;
