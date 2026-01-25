import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TrainingItem } from './TrainingItem';
import { FreeResourcesCarousel } from './FreeResourcesCarousel';

interface WorkshopSectionProps {
  workshopGallery: Array<{ image: string; link: string }>;
}

export const WorkshopSection = React.memo(({ workshopGallery }: WorkshopSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={cn(
      "bg-white/[0.03] rounded-xl border border-white/[0.06] overflow-hidden transition-all duration-200",
      isExpanded && "border-l-2 border-cyan-400/50"
    )}>
      <div 
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/[0.02]"
        onClick={toggleExpand}
      >
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400/80" />
          <span className="font-medium text-sm text-white/90">Workshop & Training</span>
        </div>
        {isExpanded ? 
          <ChevronUp className="w-4 h-4 text-white/50" /> : 
          <ChevronDown className="w-4 h-4 text-white/50" />
        }
      </div>
      
      <div className={cn(
        "overflow-hidden transition-all duration-200",
        isExpanded ? "max-h-[2000px]" : "max-h-0"
      )}>
        <div className="p-3 pt-0 space-y-2">
          <TrainingItem title="Workshop offline Optimalisasi AI untuk Pembelajaran" icon={<GraduationCap className="w-4 h-4 text-white/80" />} isLocked={false} url="https://s.id/workshop-aidukasi" />
          
          <TrainingItem title="Materi 1" icon={<GraduationCap className="w-4 h-4 text-white/80" />} isLocked={true} password="workshopaidukasi" url="https://www.canva.com/design/DAGzd1rZbVg/o31bx2uTZi_e-L8BhBb9xQ/view?utm_content=DAGzd1rZbVg&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hf70382f2b8" />
          
          <TrainingItem title="Materi 2" icon={<GraduationCap className="w-4 h-4 text-white/80" />} isLocked={true} password="workshopaidukasi" url="https://www.canva.com/design/DAGzd0kBvX4/jPp5_ue6-IQYKeOxE5v9kw/view?utm_content=DAGzd0kBvX4&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h4ffc7f610c" />
          
          <TrainingItem title="Membuat poster otomatis" icon={<GraduationCap className="w-4 h-4 text-white/80" />} isLocked={true} password="workshopaidukasi" url="https://chatgpt.com/g/g-68be39f85ac0819197bebb2105ec09f1-wiwawae-poster-assistant" />
          
          {/* Gallery Workshop - Compact */}
          <div className="pt-2">
            <h4 className="text-xs font-medium text-white/50 mb-2">Gallery</h4>
            <FreeResourcesCarousel resources={workshopGallery} />
          </div>
        </div>
      </div>
    </div>
  );
});

export default WorkshopSection;