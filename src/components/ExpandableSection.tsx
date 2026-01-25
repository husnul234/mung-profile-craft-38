
import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExpandableSectionProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  rightContent?: React.ReactNode;
  isLocked?: boolean;
  password?: string;
}

export function ExpandableSection({ 
  title, 
  icon, 
  children, 
  defaultExpanded = false,
  rightContent,
  isLocked = false,
  password
}: ExpandableSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [isUnlocked, setIsUnlocked] = useState(!isLocked);

  const toggleExpand = () => {
    if (isLocked && !isUnlocked) {
      const userPassword = prompt("Masukkan password:");
      if (userPassword === password) {
        setIsUnlocked(true);
        setIsExpanded(true);
      } else if (userPassword !== null) {
        alert("Password salah!");
      }
    } else {
      setIsExpanded(!isExpanded);
    }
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
          {icon && <span className="text-cyan-400/80">{icon}</span>}
          <span className="font-medium text-sm text-white/90">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {rightContent && <span>{rightContent}</span>}
          {isExpanded ? 
            <ChevronUp className="w-4 h-4 text-white/50" /> : 
            <ChevronDown className="w-4 h-4 text-white/50" />
          }
        </div>
      </div>
      
      <div className={cn(
        "overflow-hidden transition-all duration-200",
        isExpanded ? "max-h-[2000px]" : "max-h-0"
      )}>
        <div className="p-3 pt-0">
          {children}
        </div>
      </div>
    </div>
  );
}

export default ExpandableSection;
