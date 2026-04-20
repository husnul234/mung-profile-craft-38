import { AdminLayout } from '@/components/admin/AdminLayout';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { GraduationCap, CalendarDays, Users, BookOpen } from 'lucide-react';
import { ScheduleCalendarTab } from '@/components/admin/private-class/ScheduleCalendarTab';
import { ProgramsTab } from '@/components/admin/private-class/ProgramsTab';
import { StudentsTab } from '@/components/admin/private-class/StudentsTab';

const AdminPrivateClasses = () => {
  return (
    <AdminLayout title="Sesi Privat">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <GraduationCap className="w-6 h-6" />
          <h1 className="text-2xl font-bold">Sesi Privat 1-on-1</h1>
        </div>

        <Tabs defaultValue="jadwal" className="w-full">
          <TabsList className="grid grid-cols-3 w-full max-w-md">
            <TabsTrigger value="jadwal"><CalendarDays className="w-4 h-4 mr-1.5" />Jadwal</TabsTrigger>
            <TabsTrigger value="program"><BookOpen className="w-4 h-4 mr-1.5" />Program</TabsTrigger>
            <TabsTrigger value="siswa"><Users className="w-4 h-4 mr-1.5" />Siswa</TabsTrigger>
          </TabsList>

          <TabsContent value="jadwal" className="mt-4"><ScheduleCalendarTab /></TabsContent>
          <TabsContent value="program" className="mt-4"><ProgramsTab /></TabsContent>
          <TabsContent value="siswa" className="mt-4"><StudentsTab /></TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminPrivateClasses;
