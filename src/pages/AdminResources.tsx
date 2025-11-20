import { AdminLayout } from '@/components/admin/AdminLayout';
import { useFreeResources } from '@/hooks/useFreeResources';

const AdminResources = () => {
  const { data, isLoading, error } = useFreeResources();

  return (
    <AdminLayout title="Free Resources">
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat resources.</p>}
      <ul className="space-y-2 mt-2">
        {data?.map((item) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.link}</p>
            </div>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
};

export default AdminResources;
