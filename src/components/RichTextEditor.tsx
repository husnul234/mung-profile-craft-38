import React, { useRef, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import Link from '@tiptap/extension-link';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  List, ListOrdered, AlignLeft, AlignCenter, AlignRight,
  Heading1, Heading2, Heading3, Undo, Redo,
  ImagePlus, Youtube as YoutubeIcon, Link as LinkIcon, Link2Off, Upload,
  ExternalLink, Trash2, Check, Film,
} from 'lucide-react';

export interface RichTextEditorRef {
  insertContent: (content: string) => void;
  insertShortcode: (shortcode?: string) => void;
  getEditor: () => any;
}

export interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  onOpenVideoGallery?: () => void;
  videoGalleryActive?: boolean;
  videoGalleryCount?: number;
}

const MenuButton = ({ active, onClick, children, title, disabled }: { active?: boolean; onClick: () => void; children: React.ReactNode; title?: string; disabled?: boolean }) => (
  <Button
    type="button"
    variant={active ? 'default' : 'outline'}
    size="icon"
    className="h-7 w-7"
    onClick={onClick}
    title={title}
    disabled={disabled}
  >
    {children}
  </Button>
);

export const RichTextEditor = forwardRef<RichTextEditorRef, RichTextEditorProps>(({
  content,
  onChange,
  placeholder,
  onOpenVideoGallery,
  videoGalleryActive,
  videoGalleryCount,
}, ref) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  // --- Modal Dialog States (Replaces native browser window.prompt) ---
  // 1. Link Dialog State
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [linkOpenInNewTab, setLinkOpenInNewTab] = useState(true);
  const [linkSelectionRange, setLinkSelectionRange] = useState<{ from: number; to: number } | null>(null);
  const [isEditingExistingLink, setIsEditingExistingLink] = useState(false);

  // 2. Image URL Dialog State
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');

  // 3. YouTube Embed Dialog State
  const [youtubeDialogOpen, setYoutubeDialogOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Image.configure({ inline: false, allowBase64: false }),
      Youtube.configure({ width: 640, height: 360, nocookie: true }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
        HTMLAttributes: {
          class: 'text-[#5B8DEF] font-medium underline underline-offset-2 hover:text-[#8bb4ff] cursor-pointer transition-colors',
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm dark:prose-invert max-w-none min-h-[140px] p-3 focus:outline-none prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground prose-table:text-foreground prose-td:border-border prose-th:border-border prose-a:text-[#5B8DEF] prose-a:font-medium prose-a:underline prose-a:underline-offset-2 hover:prose-a:text-[#8bb4ff]',
      },
    },
  });

  useImperativeHandle(ref, () => ({
    insertContent: (html: string) => {
      if (editor) {
        editor.chain().focus().insertContent(html).run();
      }
    },
    insertShortcode: (shortcode = '[video-gallery]') => {
      if (editor) {
        editor.chain().focus().insertContent(`<p>${shortcode}</p>`).run();
      }
    },
    getEditor: () => editor,
  }), [editor]);

  // --- Image Upload (Supabase storage) ---
  const handleImageUpload = useCallback(async (file: File) => {
    if (!editor) return;
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, GIF, WebP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB');
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('lms-media').upload(filePath, file);
      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage.from('lms-media').getPublicUrl(filePath);
      editor.chain().focus().setImage({ src: publicUrl }).run();
      toast.success('Gambar berhasil diupload!');
    } catch (err: any) {
      toast.error(err.message || 'Gagal upload gambar');
    } finally {
      setUploading(false);
    }
  }, [editor]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
    e.target.value = '';
  }, [handleImageUpload]);

  // --- Link Actions (Custom Dialog) ---
  const openLinkDialog = useCallback(() => {
    if (!editor) return;

    // Expand to mark range if already inside a link
    if (editor.isActive('link')) {
      editor.chain().focus().extendMarkRange('link').run();
    }

    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, ' ');
    const existingHref = (editor.getAttributes('link').href as string) || '';
    const isLinkActive = editor.isActive('link');

    setLinkSelectionRange({ from, to });
    setIsEditingExistingLink(isLinkActive);

    // If existing href is present, prefill it; else if selected text looks like a URL, prefill as URL
    if (existingHref) {
      setLinkUrl(existingHref);
    } else if (/^(https?:\/\/|www\.)/i.test(selectedText.trim())) {
      setLinkUrl(selectedText.trim());
    } else {
      setLinkUrl('');
    }

    setLinkText(selectedText);
    setLinkOpenInNewTab(true);
    setLinkDialogOpen(true);
  }, [editor]);

  const handleApplyLink = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (!editor) return;

    const trimmedUrl = linkUrl.trim();

    // If URL is empty, remove existing link
    if (!trimmedUrl) {
      if (linkSelectionRange) {
        editor.chain().focus().setTextSelection(linkSelectionRange).unsetLink().run();
      } else {
        editor.chain().focus().unsetLink().run();
      }
      setLinkDialogOpen(false);
      toast.success('Link dihapus');
      return;
    }

    // Auto prepend protocol if user didn't type it
    let formattedUrl = trimmedUrl;
    if (!/^https?:\/\/|^\/|^#|^mailto:|^tel:/i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }

    const range = linkSelectionRange || editor.state.selection;
    const labelText = linkText.trim();
    const originalText = editor.state.doc.textBetween(range.from, range.to, ' ');

    if (range.from !== range.to) {
      // User had a selection range
      if (labelText && labelText !== originalText) {
        // Label text was modified: replace text with mark
        editor
          .chain()
          .focus()
          .setTextSelection(range)
          .insertContent({
            type: 'text',
            text: labelText,
            marks: [
              {
                type: 'link',
                attrs: {
                  href: formattedUrl,
                  target: linkOpenInNewTab ? '_blank' : null,
                  rel: linkOpenInNewTab ? 'noopener noreferrer' : null,
                },
              },
            ],
          })
          .run();
      } else {
        // Set link on the selected text
        editor
          .chain()
          .focus()
          .setTextSelection(range)
          .setLink({
            href: formattedUrl,
            target: linkOpenInNewTab ? '_blank' : undefined,
          })
          .run();
      }
    } else {
      // Cursor was collapsed at a single point (no selection)
      const textToInsert = labelText || formattedUrl;
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text: textToInsert,
          marks: [
            {
              type: 'link',
              attrs: {
                href: formattedUrl,
                target: linkOpenInNewTab ? '_blank' : null,
                rel: linkOpenInNewTab ? 'noopener noreferrer' : null,
              },
            },
          ],
        })
        .run();
    }

    setLinkDialogOpen(false);
    toast.success('Link berhasil diterapkan!');
  }, [editor, linkUrl, linkText, linkOpenInNewTab, linkSelectionRange]);

  const handleRemoveLink = useCallback(() => {
    if (!editor) return;
    if (linkSelectionRange) {
      editor.chain().focus().setTextSelection(linkSelectionRange).unsetLink().run();
    } else {
      editor.chain().focus().unsetLink().run();
    }
    setLinkDialogOpen(false);
    toast.success('Link berhasil dihapus');
  }, [editor, linkSelectionRange]);

  // --- Image URL Actions (Custom Dialog) ---
  const openImageDialog = useCallback(() => {
    setImageUrl('');
    setImageAlt('');
    setImageDialogOpen(true);
  }, []);

  const handleApplyImage = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (!editor) return;

    const trimmed = imageUrl.trim();
    if (!trimmed) {
      toast.error('URL gambar wajib diisi');
      return;
    }

    let formatted = trimmed;
    if (!/^https?:\/\/|^\//i.test(formatted)) {
      formatted = 'https://' + formatted;
    }

    editor.chain().focus().setImage({
      src: formatted,
      alt: imageAlt.trim() || undefined,
    }).run();

    setImageDialogOpen(false);
    toast.success('Gambar berhasil disisipkan');
  }, [editor, imageUrl, imageAlt]);

  // --- YouTube Video Actions (Custom Dialog) ---
  const openYoutubeDialog = useCallback(() => {
    setYoutubeUrl('');
    setYoutubeDialogOpen(true);
  }, []);

  const handleApplyYoutube = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (!editor) return;

    const trimmed = youtubeUrl.trim();
    if (!trimmed) {
      toast.error('URL video YouTube wajib diisi');
      return;
    }

    if (!trimmed.includes('youtube.com') && !trimmed.includes('youtu.be')) {
      toast.error('Masukkan link YouTube yang valid (youtube.com atau youtu.be)');
      return;
    }

    editor.commands.setYoutubeVideo({ src: trimmed });
    setYoutubeDialogOpen(false);
    toast.success('Video YouTube berhasil disisipkan');
  }, [editor, youtubeUrl]);

  if (!editor) return null;

  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="flex flex-wrap gap-0.5 p-1.5 border-b bg-muted/30">
        {/* Text formatting */}
        <MenuButton active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} title="Bold">
          <Bold className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic">
          <Italic className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} title="Underline">
          <UnderlineIcon className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()} title="Strikethrough">
          <Strikethrough className="w-3.5 h-3.5" />
        </MenuButton>

        <div className="w-px h-7 bg-border mx-0.5" />

        {/* Headings */}
        <MenuButton active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} title="Heading 1">
          <Heading1 className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2">
          <Heading2 className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3">
          <Heading3 className="w-3.5 h-3.5" />
        </MenuButton>

        <div className="w-px h-7 bg-border mx-0.5" />

        {/* Lists */}
        <MenuButton active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bullet List">
          <List className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Ordered List">
          <ListOrdered className="w-3.5 h-3.5" />
        </MenuButton>

        <div className="w-px h-7 bg-border mx-0.5" />

        {/* Alignment */}
        <MenuButton active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()} title="Align Left">
          <AlignLeft className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()} title="Align Center">
          <AlignCenter className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()} title="Align Right">
          <AlignRight className="w-3.5 h-3.5" />
        </MenuButton>

        <div className="w-px h-7 bg-border mx-0.5" />

        {/* Media: Upload image */}
        <MenuButton onClick={() => fileInputRef.current?.click()} title="Upload Gambar" disabled={uploading}>
          <Upload className="w-3.5 h-3.5" />
        </MenuButton>
        {/* Media: Image URL */}
        <MenuButton onClick={openImageDialog} title="Sisipkan Gambar (URL)">
          <ImagePlus className="w-3.5 h-3.5" />
        </MenuButton>
        {/* Media: YouTube */}
        <MenuButton onClick={openYoutubeDialog} title="Embed YouTube">
          <YoutubeIcon className="w-3.5 h-3.5" />
        </MenuButton>

        {/* Media: Galeri Video Vertikal (Ala Anymotion) */}
        {onOpenVideoGallery && (
          <Button
            type="button"
            variant={videoGalleryActive ? 'default' : 'outline'}
            size="sm"
            className={`h-7 px-2 text-xs gap-1 font-semibold transition-all ${
              videoGalleryActive
                ? 'bg-gradient-to-r from-pink-600 to-indigo-600 text-white hover:from-pink-700 hover:to-indigo-700 border-0 shadow-xs'
                : 'border-dashed border-primary/50 text-foreground hover:bg-primary/10'
            }`}
            onClick={onOpenVideoGallery}
            title="Buka Menu Upload / Kelola Galeri & Carousel Video (Shorts / Reels)"
          >
            <Film className="w-3.5 h-3.5 text-pink-400" />
            <span className="hidden sm:inline">Galeri Video</span>
            {typeof videoGalleryCount === 'number' && videoGalleryCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-black/30 text-[10px] font-bold">
                {videoGalleryCount}
              </span>
            )}
          </Button>
        )}

        {/* Link Actions */}
        <MenuButton active={editor.isActive('link')} onClick={openLinkDialog} title="Tambah / Edit Link">
          <LinkIcon className="w-3.5 h-3.5" />
        </MenuButton>
        {editor.isActive('link') && (
          <MenuButton
            onClick={() => {
              editor.chain().focus().unsetLink().run();
              toast.success('Link dihapus');
            }}
            title="Hapus Link"
          >
            <Link2Off className="w-3.5 h-3.5" />
          </MenuButton>
        )}

        <div className="w-px h-7 bg-border mx-0.5" />

        {/* Undo/Redo */}
        <MenuButton onClick={() => editor.chain().focus().undo().run()} title="Undo">
          <Undo className="w-3.5 h-3.5" />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().redo().run()} title="Redo">
          <Redo className="w-3.5 h-3.5" />
        </MenuButton>
      </div>

      {uploading && (
        <div className="px-3 py-1.5 text-xs text-muted-foreground bg-muted/50 border-b">
          Mengupload gambar...
        </div>
      )}

      <EditorContent editor={editor} />

      {/* ============================================================== */}
      {/* 1. DIALOG TAMBAH / EDIT LINK (DESIGN_SYSTEM Compliant)         */}
      {/* ============================================================== */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/80 rounded-2xl shadow-2xl p-6">
          <form onSubmit={handleApplyLink} className="space-y-4">
            <DialogHeader className="text-left space-y-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#5B8DEF]/15 text-[#5B8DEF] border border-[#5B8DEF]/20 flex items-center justify-center shrink-0">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold font-sora text-foreground">
                    {isEditingExistingLink ? 'Edit Link Tautan' : 'Sisipkan Link Tautan'}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground font-manrope">
                    Masukkan URL dan teks yang ingin ditautkan
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="link-text-input" className="text-xs font-medium text-foreground">
                  Teks Tautan (Anchor Text)
                </Label>
                <Input
                  id="link-text-input"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Contoh: Klik di sini atau Pelajari Lebih Lanjut"
                  className="h-9 text-sm bg-muted/40 border-border focus-visible:ring-1 focus-visible:ring-[#5B8DEF]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="link-url-input" className="text-xs font-medium text-foreground">
                  URL Tujuan <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="link-url-input"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com/..."
                  className="h-9 text-sm bg-muted/40 border-border focus-visible:ring-1 focus-visible:ring-[#5B8DEF]"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30 border border-border/60">
                <div className="space-y-0.5">
                  <Label htmlFor="link-blank-switch" className="text-xs font-medium text-foreground cursor-pointer">
                    Buka di Tab Baru
                  </Label>
                  <p className="text-[11px] text-muted-foreground">
                    Membuka tautan tanpa menutup halaman kelas LMS
                  </p>
                </div>
                <Switch
                  id="link-blank-switch"
                  checked={linkOpenInNewTab}
                  onCheckedChange={setLinkOpenInNewTab}
                />
              </div>
            </div>

            <DialogFooter className="flex-row items-center justify-between sm:justify-between pt-2 border-t border-border/60 gap-2">
              <div>
                {isEditingExistingLink && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveLink}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 text-xs h-9 px-2.5"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Hapus Link
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setLinkDialogOpen(false)}
                  className="text-xs h-9"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs h-9 font-medium"
                >
                  <Check className="w-3.5 h-3.5 mr-1.5" />
                  Simpan Link
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ============================================================== */}
      {/* 2. DIALOG SISIPKAN GAMBAR (URL)                                */}
      {/* ============================================================== */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/80 rounded-2xl shadow-2xl p-6">
          <form onSubmit={handleApplyImage} className="space-y-4">
            <DialogHeader className="text-left space-y-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <ImagePlus className="w-4 h-4" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold font-sora text-foreground">
                    Sisipkan Gambar (URL)
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground font-manrope">
                    Tempelkan tautan gambar online (PNG, JPG, SVG, WebP)
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="image-url-input" className="text-xs font-medium text-foreground">
                  URL Gambar <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="image-url-input"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... atau link media"
                  className="h-9 text-sm bg-muted/40 border-border focus-visible:ring-1 focus-visible:ring-emerald-500"
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="image-alt-input" className="text-xs font-medium text-foreground">
                  Keterangan / Alt Text (Opsional)
                </Label>
                <Input
                  id="image-alt-input"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Deskripsi singkat gambar"
                  className="h-9 text-sm bg-muted/40 border-border focus-visible:ring-1 focus-visible:ring-emerald-500"
                />
              </div>
            </div>

            <DialogFooter className="pt-2 border-t border-border/60 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setImageDialogOpen(false)}
                className="text-xs h-9"
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                className="text-xs h-9 font-medium"
              >
                <Check className="w-3.5 h-3.5 mr-1.5" />
                Sisipkan Gambar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ============================================================== */}
      {/* 3. DIALOG EMBED YOUTUBE VIDEO                                 */}
      {/* ============================================================== */}
      <Dialog open={youtubeDialogOpen} onOpenChange={setYoutubeDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/80 rounded-2xl shadow-2xl p-6">
          <form onSubmit={handleApplyYoutube} className="space-y-4">
            <DialogHeader className="text-left space-y-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-500/15 text-red-500 border border-red-500/20 flex items-center justify-center shrink-0">
                  <YoutubeIcon className="w-4 h-4" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold font-sora text-foreground">
                    Embed Video YouTube
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground font-manrope">
                    Sematkan pemutar video YouTube langsung ke materi
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="youtube-url-input" className="text-xs font-medium text-foreground">
                  URL Video YouTube <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="youtube-url-input"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                  className="h-9 text-sm bg-muted/40 border-border focus-visible:ring-1 focus-visible:ring-red-500"
                  autoFocus
                />
              </div>

              <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60 text-[11px] text-muted-foreground leading-relaxed">
                Mendukung link YouTube standar, tautan pendek (youtu.be), dan format Shorts.
              </div>
            </div>

            <DialogFooter className="pt-2 border-t border-border/60 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setYoutubeDialogOpen(false)}
                className="text-xs h-9"
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                className="text-xs h-9 font-medium"
              >
                <Check className="w-3.5 h-3.5 mr-1.5" />
                Embed Video
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
});

RichTextEditor.displayName = 'RichTextEditor';

export default RichTextEditor;
