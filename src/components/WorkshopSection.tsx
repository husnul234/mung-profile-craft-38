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
    <div className="relative bg-gradient-to-br from-purple-800 via-purple-700 to-purple-900 rounded-lg p-1 mb-3 shadow-md md:shadow-lg border border-purple-300/30 hover:shadow-lg md:hover:shadow-xl transition-all duration-300 hover:shadow-purple-400/20">
      {/* Animated light effects - only show when collapsed */}
      {!isExpanded && (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmer_8s_ease-in-out_infinite] rounded-lg"></div>
          <div className="absolute top-2 right-2 w-2 h-2 bg-purple-300 rounded-full animate-ping"></div>
          <div className="absolute bottom-2 left-2 w-1 h-1 bg-purple-200 rounded-full animate-pulse"></div>
        </>
      )}
      
      <div className="relative bg-purple-950/40 rounded-lg">
        <div className={cn(
          "expandable-section animate-fade-in",
          isExpanded ? "border-l-2 border-blue-400" : ""
        )}>
          <div 
            className="expandable-header"
            onClick={toggleExpand}
          >
            <div className="flex items-center">
              <span className="mr-2 text-blue-300"><FileText className="w-5 h-5" /></span>
              <span className="font-medium">Workshop & Training</span>
            </div>
            <div className="flex items-center">
              {isExpanded ? 
                <ChevronUp className="w-5 h-5 text-blue-300" /> : 
                <ChevronDown className="w-5 h-5 text-blue-300" />
              }
            </div>
          </div>
          
          <div 
            className={cn(
              "expandable-content",
              isExpanded ? "max-h-[2000px] p-4" : "max-h-0 p-0"
            )}
          >
            <div className="space-y-4">
              <TrainingItem title="Workshop offline Optimalisasi AI untuk Pembelajaran" icon={<GraduationCap className="w-5 h-5 text-white" />} isLocked={false} url="https://s.id/workshop-aidukasi" />
              
              <TrainingItem title="Materi 1" icon={<GraduationCap className="w-5 h-5 text-white" />} isLocked={true} password="workshopaidukasi" url="https://www.canva.com/design/DAGzd1rZbVg/o31bx2uTZi_e-L8BhBb9xQ/view?utm_content=DAGzd1rZbVg&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hf70382f2b8" />
              
              <TrainingItem title="Materi 2" icon={<GraduationCap className="w-5 h-5 text-white" />} isLocked={true} password="workshopaidukasi" url="https://www.canva.com/design/DAGzd0kBvX4/jPp5_ue6-IQYKeOxE5v9kw/view?utm_content=DAGzd0kBvX4&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h4ffc7f610c" />
              
              <TrainingItem title="Membuat poster otomatis" icon={<GraduationCap className="w-5 h-5 text-white" />} isLocked={true} password="workshopaidukasi" url="https://chatgpt.com/g/g-68be39f85ac0819197bebb2105ec09f1-wiwawae-poster-assistant" />
              
              {/* Gallery Workshop */}
              <div className="mt-4">
                <h4 className="text-sm font-medium text-purple-200 mb-3">Gallery Workshop</h4>
                <FreeResourcesCarousel resources={workshopGallery} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default WorkshopSection;