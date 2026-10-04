/**
 * Utility functions for exporting and downloading markdown content as .md files.
 */

/**
 * Triggers a browser download of markdown content as a .md file.
 * Automatically resolves a filename from YAML frontmatter `name:` or slugified title.
 */
export function downloadMarkdownSkill(title: string, content: string, defaultFilename?: string): string {
  if (!content) return '';

  let filename = '';

  // 1. Try frontmatter name: e.g. "name: ide-lead-magnet-kreator"
  const nameMatch = content.match(/^name:\s*([a-zA-Z0-9_\-\.]+)/m);
  if (nameMatch && nameMatch[1]) {
    filename = nameMatch[1].trim();
  } else if (defaultFilename) {
    filename = defaultFilename.trim();
  } else {
    // 2. Fallback to slugified title
    filename = (title || 'ai-skill')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  if (!filename) filename = 'ai-skill';
  if (!filename.endsWith('.md') && !filename.endsWith('.markdown')) {
    filename += '.md';
  }

  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return filename;
}
