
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
      "expandable-section animate-fade-in",
      isExpanded ? "border-l-2 border-blue-400" : ""
    )}>
      <div 
        className="expandable-header"
        onClick={toggleExpand}
      >
        <div className="flex items-center">
          {icon && <span className="mr-2 text-blue-300">{icon}</span>}
          <span className="font-medium">{title}</span>
        </div>
        <div className="flex items-center">
          {rightContent && <span className="mr-2">{rightContent}</span>}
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
        {children}
      </div>
    </div>
  );
}

export default ExpandableSection;
