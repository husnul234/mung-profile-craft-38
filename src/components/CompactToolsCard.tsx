import React, { useState } from 'react';
import { Bot, ExternalLink, ChevronRight } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import GPTCard from './GPTCard';
import CopyCard from './CopyCard';

interface Tool {
  type: 'gpt' | 'prompt';
  title: string;
  imageUrl?: string;
  gptUrl?: string;
  content?: string;
}

interface CompactToolsCardProps {
  title: string;
  category: 'pm' | 'kbc';
  tools: Tool[];
  accentColor?: string;
}

export const CompactToolsCard = React.memo(({ 
  title, 
  category,
  tools,
  accentColor = 'cyan'
}: CompactToolsCardProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const iconColor = category === 'pm' ? 'text-purple-400/80' : 'text-cyan-400/80';
  const previewTools = tools.slice(0, 3);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <BentoCard size="half" variant="default" className="cursor-pointer">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Bot className={`w-4 h-4 ${iconColor}`} />
              <h3 className="text-sm font-medium text-white/90">{title}</h3>
            </div>
            <ChevronRight className="w-4 h-4 text-white/30" />
          </div>
          
          <div className="flex gap-1">
            {previewTools.map((tool, index) => (
              <div 
                key={index}
                className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center overflow-hidden"
              >
                {tool.imageUrl ? (
                  <img 
                    src={tool.imageUrl} 
                    alt={tool.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <Bot className="w-4 h-4 text-white/30" />
                )}
              </div>
            ))}
            {tools.length > 3 && (
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center">
                <span className="text-[10px] text-white/50">+{tools.length - 3}</span>
              </div>
            )}
          </div>
        </BentoCard>
      </SheetTrigger>
      
      <SheetContent side="bottom" className="h-[80vh] bg-slate-900 border-slate-700">
        <SheetHeader>
          <SheetTitle className="text-white flex items-center gap-2">
            <Bot className={`w-5 h-5 ${iconColor}`} />
            {title}
          </SheetTitle>
        </SheetHeader>
        
        <div className="mt-4 space-y-2 overflow-y-auto max-h-[calc(80vh-100px)] pr-2">
          {tools.map((tool, index) => (
            tool.type === 'gpt' && tool.gptUrl ? (
              <GPTCard 
                key={index}
                title={tool.title}
                imageUrl={tool.imageUrl || ''}
                gptUrl={tool.gptUrl}
              />
            ) : tool.type === 'prompt' && tool.content ? (
              <CopyCard 
                key={index}
                title={tool.title}
                content={tool.content}
              />
            ) : null
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
});

CompactToolsCard.displayName = 'CompactToolsCard';

export default CompactToolsCard;
