import DOMPurify from 'dompurify';

/**
 * Sanitasi HTML untuk mencegah Cross-Site Scripting (XSS) - OWASP A05
 * Membersihkan script berbahaya, event handler inline (onclick, onerror, dll),
 * serta javascript: pseudo-protocol sambil mempertahankan format teks dan media yang sah.
 */
export function sanitizeHtml(dirty: string | null | undefined): string {
  if (!dirty) return '';

  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'b', 'i', 'strong', 'em', 'u', 's',
      'strike', 'sub', 'sup', 'blockquote', 'code', 'pre', 'ul', 'ol', 'li', 'a',
      'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'hr', 'div', 'iframe',
      'video', 'source'
    ],
    ALLOWED_ATTR: [
      'href', 'title', 'target', 'rel', 'src', 'alt', 'width', 'height', 'class',
      'style', 'frameborder', 'allow', 'allowfullscreen', 'colspan', 'rowspan',
      'data-video-gallery', 'data-layout', 'data-ratio', 'controls', 'poster', 'playsinline', 'autoplay', 'muted', 'loop'
    ],
    ALLOW_DATA_ATTR: true,
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
    ADD_ATTR: ['target', 'rel'],
    FORCE_BODY: true,
  });
}
