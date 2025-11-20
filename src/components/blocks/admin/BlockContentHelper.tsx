import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code } from 'lucide-react';

interface BlockContentHelperProps {
  blockType: string;
}

export function BlockContentHelper({ blockType }: BlockContentHelperProps) {
  const examples: Record<string, { description: string; example: string }> = {
    text: {
      description: 'Simple text content with optional HTML',
      example: JSON.stringify({ text: 'Your text content here', html: '<p>Optional HTML content</p>' }, null, 2),
    },
    tools: {
      description: 'Automatically fetches and displays tools from database',
      example: JSON.stringify({ note: 'No content needed - tools are loaded automatically' }, null, 2),
    },
    products: {
      description: 'Automatically fetches and displays products from database',
      example: JSON.stringify({ note: 'No content needed - products are loaded automatically' }, null, 2),
    },
    workshops: {
      description: 'Automatically fetches and displays workshops from database',
      example: JSON.stringify({ note: 'No content needed - workshops are loaded automatically' }, null, 2),
    },
    resources: {
      description: 'Automatically fetches and displays free resources from database',
      example: JSON.stringify({ note: 'No content needed - resources are loaded automatically' }, null, 2),
    },
    custom_html: {
      description: 'Custom HTML content',
      example: JSON.stringify({ html: '<div class="custom-content"><h2>Custom HTML</h2><p>Your HTML here</p></div>' }, null, 2),
    },
    image_gallery: {
      description: 'Gallery of images with optional captions and links',
      example: JSON.stringify({
        images: [
          { url: 'https://example.com/image1.jpg', caption: 'Image 1', link: 'https://example.com' },
          { url: 'https://example.com/image2.jpg', caption: 'Image 2' },
        ],
      }, null, 2),
    },
  };

  const helper = examples[blockType] || {
    description: 'Generic block content',
    example: JSON.stringify({ text: 'Content here' }, null, 2),
  };

  return (
    <Card className="bg-muted/50">
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Code className="w-4 h-4" />
          Content Format Help
        </CardTitle>
        <CardDescription>{helper.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <pre className="text-xs bg-background p-3 rounded-md overflow-x-auto border">
          {helper.example}
        </pre>
      </CardContent>
    </Card>
  );
}
