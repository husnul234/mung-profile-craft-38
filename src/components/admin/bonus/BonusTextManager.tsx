import React, { useState } from 'react';
import { useBonusTextContents, BonusTextContent } from '@/hooks/useBonusTextContents';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, FileText } from 'lucide-react';

interface BonusTextManagerProps {
  bonusType: 'global' | 'bundle_item';
  bonusId: string;
}

const BonusTextManager: React.FC<BonusTextManagerProps> = ({ bonusType, bonusId }) => {
  const { textsQuery, createText, updateText, deleteText } = useBonusTextContents(bonusType, bonusId);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', content: '' });

  const texts = textsQuery.data || [];

  const startAdd = () => {
    setEditingId(null);
    setForm({ title: '', content: '' });
    setAdding(true);
  };

  const startEdit = (t: BonusTextContent) => {
    setAdding(false);
    setEditingId(t.id);
    setForm({ title: t.title, content: t.content });
  };

  const handleSave = () => {
    if (editingId) {
      updateText.mutate({ id: editingId, title: form.title, content: form.content }, {
        onSuccess: () => { setEditingId(null); setForm({ title: '', content: '' }); },
      });
    } else {
      createText.mutate({ title: form.title, content: form.content, order_index: texts.length }, {
        onSuccess: () => { setAdding(false); setForm({ title: '', content: '' }); },
      });
    }
  };

  const handleCancel = () => {
    setAdding(false);
    setEditingId(null);
    setForm({ title: '', content: '' });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-1.5 text-sm font-medium">
          <FileText className="w-4 h-4" /> Teks Bonus
        </Label>
        {!adding && !editingId && (
          <Button type="button" variant="outline" size="sm" onClick={startAdd}>
            <Plus className="w-3 h-3 mr-1" /> Tambah
          </Button>
        )}
      </div>

      {textsQuery.isLoading ? (
        <Skeleton className="h-16 w-full" />
      ) : (
        <div className="space-y-2">
          {texts.map(t => (
            editingId === t.id ? (
              <div key={t.id} className="border rounded-lg p-3 space-y-2 bg-muted/30">
                <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Judul teks" />
                <Textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Isi teks / prompt..." rows={4} />
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" size="sm" onClick={handleCancel}>Batal</Button>
                  <Button type="button" size="sm" onClick={handleSave} disabled={!form.title || !form.content || updateText.isPending}>Simpan</Button>
                </div>
              </div>
            ) : (
              <div key={t.id} className="border rounded-lg p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{t.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2 whitespace-pre-wrap">{t.content}</p>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(t)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => { if (confirm('Hapus teks ini?')) deleteText.mutate(t.id); }}>
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            )
          ))}
        </div>
      )}

      {adding && (
        <div className="border rounded-lg p-3 space-y-2 bg-muted/30">
          <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Judul teks (misal: Prompt ChatGPT)" />
          <Textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Isi teks / prompt..." rows={4} />
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={handleCancel}>Batal</Button>
            <Button type="button" size="sm" onClick={handleSave} disabled={!form.title || !form.content || createText.isPending}>Tambahkan</Button>
          </div>
        </div>
      )}

      {texts.length === 0 && !adding && (
        <p className="text-xs text-muted-foreground text-center py-2">Belum ada teks bonus.</p>
      )}
    </div>
  );
};

export default BonusTextManager;
