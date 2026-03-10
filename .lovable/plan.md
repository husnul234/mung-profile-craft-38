

# Upgrade Rich Text Editor: Image & Video Upload Support

## Current State
The RichTextEditor uses TipTap with basic formatting only. No `@tiptap/extension-image` or `@tiptap/extension-youtube` installed. No storage bucket exists for LMS media uploads.

## Plan

### 1. Install TipTap Extensions
- `@tiptap/extension-image` -- inline images in editor
- `@tiptap/extension-youtube` -- embed YouTube videos
- `@tiptap/extension-link` -- clickable links

### 2. Create Storage Bucket (Database Migration)
```sql
INSERT INTO storage.buckets (id, name, public) VALUES ('lms-media', 'lms-media', true);
-- RLS: authenticated users can upload, public can read
```

### 3. Upgrade `RichTextEditor.tsx`
- Add Image, YouTube, and Link extensions to editor
- Add toolbar buttons:
  - **Image upload** (opens file picker, uploads to `lms-media` bucket, inserts image URL)
  - **Image URL** (paste external URL)
  - **YouTube embed** (paste YouTube URL)
  - **Link** (add/remove hyperlink)
- Upload handler: uses Supabase storage client to upload file, gets public URL, inserts into editor

### 4. No changes to AdminLmsCourses or MemberLmsLesson
The editor output is already HTML -- images and embeds will render correctly via `dangerouslySetInnerHTML` with `prose` styling.

## Files Changed

| File | Action |
|---|---|
| `package.json` | Add `@tiptap/extension-image`, `@tiptap/extension-youtube`, `@tiptap/extension-link` |
| Migration SQL | Create `lms-media` storage bucket + RLS policies |
| `src/components/RichTextEditor.tsx` | Add image upload, YouTube embed, link toolbar buttons |

