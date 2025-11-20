import { AdminLayout } from '@/components/admin/AdminLayout';
import { useProfile } from '@/hooks/useProfile';

const AdminProfile = () => {
  const { data, isLoading, error } = useProfile();

  return (
    <AdminLayout title="Profile Settings">
      {isLoading && <p>Loading...</p>}
      {error && <p className="text-destructive">Gagal memuat profile.</p>}
      {data && (
        <div className="space-y-2">
          <p><span className="font-semibold">Nama:</span> {data.name}</p>
          <p><span className="font-semibold">Title:</span> {data.title}</p>
          <p><span className="font-semibold">WhatsApp:</span> {data.whatsapp}</p>
          <p><span className="font-semibold">Instagram:</span> {data.instagram}</p>
          <p><span className="font-semibold">YouTube:</span> {data.youtube}</p>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProfile;
