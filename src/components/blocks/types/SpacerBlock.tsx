import { Tables } from '@/integrations/supabase/types';

type ContentBlock = Tables<'content_blocks'>;

interface SpacerBlockProps {
  block: ContentBlock;
  layoutStyle?: string;
}

export function SpacerBlock({ block, layoutStyle = 'default' }: SpacerBlockProps) {
  const content = block.content as {
    height?: 'sm' | 'md' | 'lg' | 'xl' | 'custom';
    custom_height?: string;
  };

  const height = content.height || 'md';

  const heightClass = {
    sm: 'h-8',
    md: 'h-16',
    lg: 'h-24',
    xl: 'h-32',
    custom: '',
  }[height];

  const style = height === 'custom' && content.custom_height
    ? { height: content.custom_height }
    : undefined;

  return <div className={heightClass} style={style} />;
}
