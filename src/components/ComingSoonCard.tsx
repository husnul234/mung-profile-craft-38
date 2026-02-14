import React from 'react';
import { Plus } from 'lucide-react';
import { BentoCard } from './ui/BentoCard';

export const ComingSoonCard = React.memo(() => {
  return (
    <BentoCard size="full" variant="default" className="flex items-center justify-center py-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="w-10 h-10 rounded-full bg-muted border border-dashed border-border flex items-center justify-center">
          <Plus className="w-5 h-5 text-muted-foreground/50" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Coming Soon</p>
          <p className="text-[10px] text-muted-foreground/60">More powerful tools in development</p>
        </div>
      </div>
    </BentoCard>
  );
});

ComingSoonCard.displayName = 'ComingSoonCard';
export default ComingSoonCard;
