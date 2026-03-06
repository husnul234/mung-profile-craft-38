

# Plan: Workshop Image/Carousel + LMS Rich Text for Video

## 1. Workshop Header Image Upload

**`AdminWorkshops.tsx`**: Add `headerImageUrl` state and an image URL input field in the "Info Utama Workshop" section. Save it alongside existing fields in `layout_preferences`.

**`CompactWorkshopCard.tsx`**: Use `workshopHeader.imageUrl` as the featured image (fallback to gallery/training image as current).

## 2. Multiple Workshops with Carousel

Currently, there is only one workshop header stored in `layout_preferences`. To support multiple workshops:

**Database**: Create a new `workshops` table with columns: `id`, `title`, `description`, `image_url`, `link`, `button_text`, `order_index`, `is_active`, `created_at`, `updated_at`. RLS: public read (active), admin all.

**`AdminWorkshops.tsx`**: Replace the single "Info Utama Workshop" form with a CRUD list for multiple workshop entries (similar to training items pattern). Each workshop has title, description, image URL, link, button text.

**`CompactWorkshopCard.tsx`**: Fetch from `workshops` table instead of `layout_preferences`. If 1 workshop, show single card. If 2+, wrap in an Embla carousel (already installed: `embla-carousel-react`).

**New hook `useWorkshops.ts`**: Query the `workshops` table.

Remove the `workshop_header` key usage from `layout_preferences` (migrate data).

## 3. LMS: Video Lessons with Text Content + Rich Text Editor

**`AdminLmsCourses.tsx`** (CourseLessons dialog, lines 71-74):
- When `content_type === 'video'`, show BOTH the video URL input AND a rich text editor for content (currently it's either/or)
- Replace the plain `Textarea` for text content with TipTap rich text editor (already installed: `@tiptap/react`, `@tiptap/starter-kit`, etc.)

**`MemberLmsLesson.tsx`** (lines 107-127):
- When `content_type === 'video'`, render the video embed AND the text content below it (currently only shows video)
- Render text content as HTML (from rich text editor) instead of plain `<pre>` tag
- Keep the copy button for plain text fallback

**New component `RichTextEditor.tsx`**: A reusable TipTap editor component with toolbar (bold, italic, underline, headings, lists, text align, color, font family) using the already-installed TipTap extensions.

## Files Changed

| File | Action |
|---|---|
| `supabase/migrations/` | New migration: create `workshops` table |
| `src/hooks/useWorkshops.ts` | New: query `workshops` table |
| `src/pages/AdminWorkshops.tsx` | Replace single header form with CRUD for multiple workshops |
| `src/components/CompactWorkshopCard.tsx` | Carousel for multiple workshops |
| `src/components/RichTextEditor.tsx` | New: reusable TipTap rich text editor |
| `src/pages/AdminLmsCourses.tsx` | Show text editor for video lessons too |
| `src/pages/MemberLmsLesson.tsx` | Show text content below video |

