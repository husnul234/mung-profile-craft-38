import { AdminLayout } from '@/components/admin/AdminLayout';
import { useWorkshopItems } from '@/hooks/useWorkshopItems';

const AdminWorkshops = () => {
  const { data: trainings } = useWorkshopItems('training');
  const { data: gallery } = useWorkshopItems('gallery');

  return (
    <AdminLayout title="Workshop & Training">
      <h2 className="text-lg font-semibold mb-3">Training Items</h2>
      <ul className="space-y-2 mb-6">
        {trainings?.map((item) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.type}</p>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="text-lg font-semibold mb-3">Gallery Items</h2>
      <ul className="space-y-2">
        {gallery?.map((item) => (
          <li key={item.id} className="border rounded-md px-3 py-2 flex justify-between items-center">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.url}</p>
            </div>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
};

export default AdminWorkshops;
