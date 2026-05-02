import React, { useMemo } from 'react';
import { MemberLayout } from '@/components/member/MemberLayout';
import { PromoMaterialsView } from '@/components/member/PromoMaterialsView';
import { usePromoMaterials } from '@/hooks/usePromoMaterials';
import { useMemberAuth } from '@/hooks/useMemberAuth';
import { useMemberBonuses } from '@/hooks/useMemberBonuses';
import { useAffiliateProfile } from '@/hooks/useAffiliate';
import { useMyEnrollments } from '@/hooks/usePrivateClassEnrollments';
import { useMemberSlots } from '@/hooks/usePrivateClassSlots';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight, BookOpen, CalendarClock, Gift, MessageCircle, Package, Share2, Video } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TierBadge } from '@/components/member/TierBadge';
import { PrivateClassProgressCard } from '@/components/member/PrivateClassProgressCard';
import { Link } from 'react-router-dom';

const MemberDashboard = () => {
  const { materialsQuery } = usePromoMaterials();
  const { profile } = useMemberAuth();
  const { bonusesQuery } = useMemberBonuses();
  const { data: affiliateProfile } = useAffiliateProfile();
  const { data: enrollments = [], isLoading: loadingEnrollments } = useMyEnrollments(profile?.id);
  const { myUpcoming } = useMemberSlots(profile?.id);

  const userTier = profile?.tier || 'free';
  const materials = materialsQuery.data || [];
  const isLoading = materialsQuery.isLoading || bonusesQuery.isLoading || loadingEnrollments || myUpcoming.isLoading;
  const activeEnrollments = enrollments.filter((item: any) => item.status === 'active');
  const totalRemaining = activeEnrollments.reduce((sum: number, item: any) => sum + (item.sessions_remaining || 0), 0);
  const upcomingSession = useMemo(() => {
    const now = new Date();
    return (myUpcoming.data || [])
      .filter((item: any) => new Date(item.end_time) >= now && item.status !== 'cancelled' && item.status !== 'completed')
      .sort((a: any, b: any) => a.start_time.localeCompare(b.start_time))[0];
  }, [myUpcoming.data]);
  const waInquiryLink = 'https://wa.me/6288228511309?text=Assalamu%E2%80%99alaikum%20Pak%20Husnul,%20saya%20ingin%20tanya%20slot%20kosong%20dan%20materi%20sesi%20privat.';
  const formatDate = (iso?: string) => iso ? new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }) : '-';
  const formatTime = (iso?: string) => iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-';
  const latestMaterialCount = materials.slice(0, 3).length;
  const shortcuts = [
    { title: 'Materi Promosi', icon: Package, path: '/member/promo-materials', desc: 'Akses semua materi promosi' },
    { title: 'Sesi Privat', icon: CalendarClock, path: '/member/private-class', desc: 'Lihat slot dan booking sesi' },
    { title: 'Bonus', icon: Gift, path: '/member/bonus', desc: 'Cek bonus member aktif' },
    { title: 'Affiliate', icon: Share2, path: '/member/affiliate', desc: 'Pantau referral dan komisi' },
  ];

  return (
    <MemberLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold">Dashboard Member</h1>
              <TierBadge tier={userTier as 'free' | 'premium' | 'vip'} />
            </div>
            <p className="text-muted-foreground">Pusat akses member Anda untuk materi promosi, sesi privat, bonus, dan affiliate.</p>
          </div>
          <Button asChild>
            <a href={waInquiryLink} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="w-4 h-4 mr-2" /> Hubungi Admin
            </a>
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full" />)}
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardHeader className="pb-2"><CardDescription>Materi Promosi</CardDescription><CardTitle className="text-3xl">{materials.length}</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">Materi aktif yang bisa Anda akses sesuai tier.</CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2"><CardDescription>Sesi Privat</CardDescription><CardTitle className="text-3xl">{totalRemaining}</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">Sisa sesi dari {activeEnrollments.length} program aktif.</CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2"><CardDescription>Bonus</CardDescription><CardTitle className="text-3xl">{bonusesQuery.data?.length || 0}</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">Bonus aktif untuk membantu promosi dan penjualan.</CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2"><CardDescription>Affiliate</CardDescription><CardTitle className="text-3xl">{affiliateProfile?.total_clicks || 0}</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">Total klik referral dengan komisi Rp {(Number(affiliateProfile?.total_earned || 0)).toLocaleString('id-ID')}.</CardContent>
              </Card>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
              <Card>
                <CardHeader>
                  <CardDescription>Sesi privat terdekat</CardDescription>
                  <CardTitle className="flex items-center gap-2"><CalendarClock className="w-5 h-5" /> Sesi Mendatang</CardTitle>
                </CardHeader>
                <CardContent>
                  {upcomingSession ? (
                    <div className="space-y-4">
                      <div>
                        <p className="text-lg font-semibold">{upcomingSession.program?.title || 'Sesi Privat'}</p>
                        <p className="text-sm text-muted-foreground">{formatDate(upcomingSession.start_time)} • {formatTime(upcomingSession.start_time)} - {formatTime(upcomingSession.end_time)} WIB</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild={!!upcomingSession.meet_link} disabled={!upcomingSession.meet_link}>
                          {upcomingSession.meet_link ? <a href={upcomingSession.meet_link} target="_blank" rel="noreferrer"><Video className="w-4 h-4 mr-2" />Join Google Meet</a> : <span><Video className="w-4 h-4 mr-2" />Link belum tersedia</span>}
                        </Button>
                        {upcomingSession.materials_url && (
                          <Button asChild variant="outline"><a href={upcomingSession.materials_url} target="_blank" rel="noreferrer"><BookOpen className="w-4 h-4 mr-2" />Lihat Materi</a></Button>
                        )}
                        <Button asChild variant="ghost"><Link to="/member/private-class">Lihat Semua Sesi</Link></Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">Belum ada sesi terjadwal. Anda bisa cek kalender slot guru atau langsung hubungi admin.</p>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild><Link to="/member/private-class">Lihat Kalender Slot</Link></Button>
                        <Button asChild variant="outline"><a href={waInquiryLink} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4 mr-2" />Hubungi Admin</a></Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardDescription>Aksi cepat</CardDescription>
                  <CardTitle>Menu favorit</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  {shortcuts.map((item) => (
                    <Link key={item.path} to={item.path} className="rounded-lg border p-4 hover:bg-accent/40 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="rounded-md border p-2"><item.icon className="w-4 h-4" /></div>
                        <div className="min-w-0">
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 ml-auto text-muted-foreground" />
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <PrivateClassProgressCard memberId={profile?.id} />
              <Card>
                <CardHeader>
                  <CardDescription>Bantuan cepat</CardDescription>
                  <CardTitle>Butuh bantuan?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">Tanyakan slot kosong, materi privat, atau alur booking langsung ke WhatsApp admin.</p>
                  <Button asChild className="w-full"><a href={waInquiryLink} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4 mr-2" />Hubungi Admin</a></Button>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <CardDescription>Preview materi</CardDescription>
                    <CardTitle>Materi Promosi Terbaru</CardTitle>
                  </div>
                  <Button asChild variant="outline"><Link to="/member/promo-materials">Lihat Semua</Link></Button>
                </CardHeader>
                <CardContent>
                  {latestMaterialCount > 0 ? <PromoMaterialsView limitProducts={2} previewMode /> : <p className="text-sm text-muted-foreground">Belum ada materi promosi terbaru.</p>}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardDescription>Bantuan cepat</CardDescription>
                  <CardTitle>Butuh bantuan?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">Tanyakan slot kosong, materi privat, atau alur booking langsung ke WhatsApp admin.</p>
                  <Button asChild className="w-full"><a href={waInquiryLink} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4 mr-2" />Hubungi Admin</a></Button>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </MemberLayout>
  );
};

export default MemberDashboard;
