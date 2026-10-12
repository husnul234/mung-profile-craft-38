/**
 * Utility functions for parsing, formatting, and downloading LMS Prompts and Submateri.
 */

export interface ParsedPromptContent {
  prompt: string;
  description: string;
}

/**
 * Parses raw lesson content into prompt text and optional usage description.
 * Gracefully handles JSON-encoded structured prompt or raw plain-text.
 */
export function parsePromptLessonContent(raw: string | null | undefined): ParsedPromptContent {
  if (!raw || typeof raw !== 'string') {
    return { prompt: '', description: '' };
  }

  const trimmed = raw.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const data = JSON.parse(trimmed);
      if (data && typeof data === 'object') {
        const prompt = typeof data.prompt === 'string' ? data.prompt : '';
        const description = typeof data.description === 'string' ? data.description : '';
        if (prompt || description) {
          return { prompt, description };
        }
      }
    } catch {
      // Not valid JSON, fallback to plain text
    }
  }

  return { prompt: raw, description: '' };
}

/**
 * Serializes prompt text and usage description into storage format.
 */
export function serializePromptLessonContent(prompt: string, description: string): string {
  const cleanPrompt = prompt || '';
  const cleanDesc = (description || '').trim();

  if (!cleanDesc) {
    return cleanPrompt;
  }

  return JSON.stringify({
    prompt: cleanPrompt,
    description: cleanDesc,
  });
}

/**
 * Sanitizes a title string into a safe filename.
 */
export function sanitizeFilename(name: string, extension: string = 'txt'): string {
  const clean = (name || 'prompt-template')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'prompt';
  return clean.endsWith(`.${extension}`) ? clean : `${clean}.${extension}`;
}

/**
 * Triggers a browser download of a prompt as a .txt file.
 */
export function downloadPromptAsTxt(title: string, promptText: string, description?: string): string {
  if (!promptText && !description) return '';

  let fileContent = '';
  if (description && description.trim()) {
    fileContent = `${title ? title.toUpperCase() + '\n' + '='.repeat(title.length) + '\n\n' : ''}Panduan / Keterangan:\n${description.trim()}\n\n${'-'.repeat(40)}\nTEMPLATE PROMPT:\n${'-'.repeat(40)}\n\n${promptText}`;
  } else {
    fileContent = promptText;
  }

  const filename = sanitizeFilename(title || 'prompt-template', 'txt');
  const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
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

/**
 * Downloads multiple prompt items into a single compiled .txt file.
 */
export function downloadAllPromptsPack(
  packTitle: string,
  items: Array<{ title: string; prompt: string; description?: string }>
): string {
  if (!items || items.length === 0) return '';

  const header = `================================================================================\n${(packTitle || 'RESOURCE KIT PROMPTS').toUpperCase()}\nKumpulan Template Prompt Siap Pakai\n================================================================================\n\n`;

  const sections = items.map((item, idx) => {
    const num = idx + 1;
    const itemTitle = `${num}. ${item.title || 'Prompt ' + num}`;
    let itemBody = '';
    if (item.description && item.description.trim()) {
      itemBody += `Keterangan:\n${item.description.trim()}\n\n`;
    }
    itemBody += `[PROMPT]:\n${item.prompt || ''}\n`;

    return `--------------------------------------------------------------------------------\n${itemTitle}\n--------------------------------------------------------------------------------\n${itemBody}`;
  });

  const fullContent = header + sections.join('\n\n') + '\n\n================================================================================\nEnd of Prompts Pack\n';

  const filename = sanitizeFilename(packTitle || 'prompt-pack', 'txt');
  const blob = new Blob([fullContent], { type: 'text/plain;charset=utf-8' });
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
