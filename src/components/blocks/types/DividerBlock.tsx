import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface DividerBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function DividerBlock({ block, layoutStyle = 'default' }: DividerBlockProps) {
  const content = block.content as {
    style?: 'line' | 'dots' | 'gradient' | 'space';
    thickness?: 'thin' | 'medium' | 'thick';
    color?: string;
    margin?: 'sm' | 'md' | 'lg';
  };

  const style = content.style || 'line';
  const thickness = content.thickness || 'thin';
  const margin = content.margin || 'md';

  const marginClass = {
    sm: 'my-4',
    md: 'my-8',
    lg: 'my-12',
  }[margin];

  const thicknessValue = {
    thin: '1px',
    medium: '2px',
    thick: '4px',
  }[thickness];

  if (style === 'space') {
    return <div className={marginClass} />;
  }

  if (style === 'dots') {
    return (
      <div className={`flex justify-center items-center gap-2 ${marginClass}`}>
        <span className="w-2 h-2 rounded-full bg-border" />
        <span className="w-2 h-2 rounded-full bg-border" />
        <span className="w-2 h-2 rounded-full bg-border" />
      </div>
    );
  }

  if (style === 'gradient') {
    return (
      <div className={marginClass}>
        <div 
          className="h-px w-full"
          style={{ 
            background: 'linear-gradient(to right, transparent, hsl(var(--border)), transparent)',
            height: thicknessValue 
          }}
        />
      </div>
    );
  }

  return (
    <div className={marginClass}>
      <hr 
        className="border-border" 
        style={{ 
          borderTopWidth: thicknessValue,
          borderColor: content.color || 'hsl(var(--border))'
        }} 
      />
    </div>
  );
}
