import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, FileText, Link2, FileSignature } from 'lucide-react';
import { useProgramMaterials, type ProgramMaterial } from '@/hooks/usePrivateClassMaterials';
import { useState } from 'react';
import { MaterialFormDialog, type MaterialFormValue } from './MaterialFormDialog';

const iconFor = (t: string) => t === 'link' ? Link2 : t === 'text' ? FileSignature : FileText;

export const ProgramMaterialsList = ({ programId }: { programId: string }) => {
  const { data: materials = [], isLoading, upsert, remove } = useProgramMaterials(programId);
  const [dialog, setDialog] = useState<{ open: boolean; data?: Partial<MaterialFormValue> }>({ open: false });

  return (
    <div className="mt-3 pt-3 border-t space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground uppercase">Materi Program ({materials.length})</p>
        <Button size="sm" variant="outline" onClick={() => setDialog({ open: true, data: { order_index: materials.length } })}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Tambah Materi
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-12 w-full" />
      ) : materials.length === 0 ? (
        <p className="text-xs text-muted-foreground italic py-2">Belum ada materi.</p>
      ) : (
        <div className="space-y-1.5">
          {materials.map(m => {
            const Icon = iconFor(m.material_type);
            return (
              <div key={m.id} className="flex items-center justify-between gap-2 bg-muted/40 rounded p-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Icon className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                  <span className="text-sm truncate">{m.title}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setDialog({ open: true, data: m })}><Pencil className="w-3.5 h-3.5" /></Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button size="icon" variant="ghost" className="h-7 w-7 text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Hapus materi?</AlertDialogTitle><AlertDialogDescription>"{m.title}" akan dihapus.</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={() => remove.mutate(m.id)}>Hapus</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <MaterialFormDialog
        open={dialog.open}
        onOpenChange={o => setDialog({ open: o, data: o ? dialog.data : undefined })}
        initial={dialog.data}
        uploadFolder={`programs/${programId}`}
        onSave={v => upsert.mutate({ ...v, program_id: programId } as any, { onSuccess: () => setDialog({ open: false }) })}
      />
    </div>
  );
};
