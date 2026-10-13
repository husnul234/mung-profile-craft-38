/**
 * Validasi Berkas Unggahan - OWASP A08 (Software or Data Integrity Failures)
 * Memastikan tipe MIME, ekstensi, dan ukuran file memenuhi standar keamanan ketat.
 */

export interface FileValidationOptions {
  allowedMimeTypes?: string[];
  allowedExtensions?: string[];
  maxSizeBytes?: number;
}

export const DEFAULT_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const DEFAULT_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

export const DEFAULT_DOCUMENT_MIME_TYPES = [
  ...DEFAULT_IMAGE_MIME_TYPES,
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'text/plain',
];

export const DEFAULT_DOCUMENT_EXTENSIONS = [
  ...DEFAULT_IMAGE_EXTENSIONS,
  'pdf',
  'doc',
  'docx',
  'zip',
  'txt',
];

export const MAX_FILE_SIZE_5MB = 5 * 1024 * 1024;
export const MAX_FILE_SIZE_20MB = 20 * 1024 * 1024;

export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitizedFilename: string;
}

export function validateFileUpload(
  file: File,
  options: FileValidationOptions = {}
): ValidationResult {
  const {
    allowedMimeTypes = DEFAULT_IMAGE_MIME_TYPES,
    allowedExtensions = DEFAULT_IMAGE_EXTENSIONS,
    maxSizeBytes = MAX_FILE_SIZE_5MB,
  } = options;

  if (!file) {
    return { valid: false, error: 'Berkas tidak ditemukan.', sanitizedFilename: '' };
  }

  // 1. Validasi Ukuran Berkas
  if (file.size > maxSizeBytes) {
    const maxMb = Math.round(maxSizeBytes / (1024 * 1024));
    return {
      valid: false,
      error: `Ukuran file melebihi batas maksimal (${maxMb}MB).`,
      sanitizedFilename: '',
    };
  }

  // 2. Ekstrak dan Validasi Ekstensi
  const parts = file.name.split('.');
  const ext = (parts.pop() || '').toLowerCase();
  if (!ext || !allowedExtensions.includes(ext)) {
    return {
      valid: false,
      error: `Format ekstensi .${ext} tidak diizinkan. Ekstensi yang didukung: ${allowedExtensions.join(', ')}`,
      sanitizedFilename: '',
    };
  }

  // 3. Validasi Tipe MIME
  if (!allowedMimeTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Tipe file (${file.type || 'tidak diketahui'}) tidak diizinkan.`,
      sanitizedFilename: '',
    };
  }

  // 4. Sanitasi nama file untuk mencegah directory traversal atau karakter khusus
  const baseName = parts.join('.').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
  const sanitizedFilename = `${baseName || 'upload'}.${ext}`;

  return {
    valid: true,
    sanitizedFilename,
  };
}
