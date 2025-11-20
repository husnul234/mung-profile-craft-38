import { AdminLayout } from '@/components/admin/AdminLayout';
import { useTools } from '@/hooks/useTools';

const AdminTools = () => {
  const { data: pmTools, isLoading: loadingPm, error: errorPm } = useTools('pm');
  const { data: kbcTools, isLoading: loadingKbc, error: errorKbc } = useTools('kbc');

  const isLoading = loadingPm || loadingKbc;
  const hasError = errorPm || errorKbc;

  return (
    <AdminLayout title="Tools">
      {isLoading && <p>Loading...</p>}
      {hasError && <p className="text-destructive">Gagal memuat tools.</p>}

      <h2 className="text-lg font-semibold mb-2">PM Tools</h2>
      <ul className="space-y-2 mb-6">
        {pmTools?.map((item) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.category} • {item.type}</p>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="text-lg font-semibold mb-2">KBC Tools</h2>
      <ul className="space-y-2">
        {kbcTools?.map((item) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.category} • {item.type}</p>
            </div>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
};

export default AdminTools;
