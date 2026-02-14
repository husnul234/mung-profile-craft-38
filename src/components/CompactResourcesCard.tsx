import React, { useState } from 'react';
import { FolderOpen, ChevronRight, Bot, BookOpen, Play, Gift } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import { Skeleton } from './ui/skeleton';
import { useFreeResources } from '@/hooks/useFreeResources';

const tabs = [
  { key: 'all', label: 'All Resources' },
  { key: 'tools', label: 'Tools PM' },
  { key: 'free', label: 'Free Assets' },
  { key: 'tutorials', label: 'Tutorials' },
];

const staticItems = [
  { title: 'Product Mgmt Kit', subtitle: 'Templates & Frameworks', icon: FolderOpen, category: 'tools', link: '#' },
  { title: 'Bank Prompt AI', subtitle: 'Collection of 500+ prompts', icon: Bot, category: 'tools', link: '#' },
  { title: 'Custom GPT Guide', subtitle: 'Video tutorial series', icon: BookOpen, category: 'tutorials', link: '#' },
  { title: 'Learning Apps', subtitle: 'Educational tools list', icon: Play, category: 'tutorials', link: '#' },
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

  // Map DB resources to items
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
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white/90">Curated Resources</h3>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-3 overflow-x-auto hide-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'bg-white/10 text-white'
                : 'bg-white/[0.03] text-white/40 hover:text-white/60'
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
          return (
            <a
              key={index}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.04] transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-white/50" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/80 truncate group-hover:text-white transition-colors">{item.title}</p>
                <p className="text-[10px] text-white/30 truncate">{item.subtitle}</p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/40 flex-shrink-0" />
            </a>
          );
        })}
      </div>
    </BentoCard>
  );
});

CompactResourcesCard.displayName = 'CompactResourcesCard';
export default CompactResourcesCard;
