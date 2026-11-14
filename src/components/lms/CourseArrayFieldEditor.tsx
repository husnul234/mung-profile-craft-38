import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Sparkles, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface CourseArrayFieldEditorProps {
  title: string;
  subtitle: string;
  items?: string[] | null;
  placeholder?: string;
  defaultItems: string[];
  onChange: (items: string[]) => void;
  itemLabel?: string;
}

export function CourseArrayFieldEditor({
  title,
  subtitle,
  items,
  placeholder,
  defaultItems,
  onChange,
  itemLabel = 'Poin',
}: CourseArrayFieldEditorProps) {
  const currentList = Array.isArray(items) ? items : [];

  const handleUpdate = (index: number, val: string) => {
    const next = [...currentList];
    next[index] = val;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    const next = currentList.filter((_, i) => i !== index);
    onChange(next);
  };

  const handleAdd = () => {
    onChange([...currentList, '']);
  };

  const handleLoadDefault = () => {
    onChange([...defaultItems]);
    toast.success(`Template ${title} berhasil dimuat!`);
  };

  return (
    <div className="p-4 sm:p-5 rounded-xl border border-border/80 bg-muted/20 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <Label className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <span>{title}</span>
            <Badge variant="secondary" className="text-[10px] ml-1">
              {currentList.length} {itemLabel}
            </Badge>
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {currentList.length === 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLoadDefault}
              className="h-7 text-xs gap-1 border-dashed"
            >
              <Sparkles className="w-3 h-3 text-amber-500" /> Muat Template Bawaan
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAdd}
            className="h-7 text-xs gap-1"
          >
            <Plus className="w-3 h-3" /> Tambah {itemLabel}
          </Button>
        </div>
      </div>

      {currentList.length === 0 ? (
        <div className="p-4 text-center border border-dashed rounded-lg bg-background/50">
          <p className="text-xs text-muted-foreground mb-2">
            Belum ada {itemLabel.toLowerCase()} khusus. Jika dibiarkan kosong, sistem akan otomatis menampilkan template default di halaman publik.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLoadDefault}
            className="h-8 text-xs gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Muat &amp; Sesuaikan Template Bawaan ({defaultItems.length} {itemLabel})
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {currentList.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground w-6 text-right select-none shrink-0">
                {idx + 1}.
              </span>
              <Input
                value={item}
                onChange={e => handleUpdate(idx, e.target.value)}
                placeholder={placeholder || `Tulis ${itemLabel.toLowerCase()}...`}
                className="text-xs sm:text-sm h-9 bg-background flex-1"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleRemove(idx)}
                className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                title={`Hapus ${itemLabel}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
          <div className="flex items-center justify-between pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleAdd}
              className="h-7 text-xs text-primary hover:text-primary/80 gap-1 px-2"
            >
              <Plus className="w-3 h-3" /> Tambah {itemLabel} Berikutnya
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLoadDefault}
              className="h-7 text-[11px] text-muted-foreground hover:text-foreground gap-1 px-2"
            >
              Reset ke Template Bawaan
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
