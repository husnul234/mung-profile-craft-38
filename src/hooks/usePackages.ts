import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type PackageItemType = 'ai_skill' | 'file' | 'link' | 'video' | 'text' | 'license';

export interface PackageProduct {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  price: number;
  original_price: number | null;
  has_license: boolean;
  /** Opsional: kolom baru, belum ada sebelum migrasi create_package_progress dijalankan. */
  show_progress?: boolean | null;
  is_active: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface PackageItem {
  id: string;
  package_id: string;
  item_type: PackageItemType;
  ai_skill_id: string | null;
  title: string;
  description: string | null;
  url: string | null;
  content: string | null;
  step_label: string | null;
  /** Opsional: kolom baru, belum ada sebelum migrasi video+varian dijalankan. */
  youtube_url?: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface PackageSkillVariant {
  id: string;
  item_id: string;
  ai_label: string;
  skill_id: string | null;
  content: string | null;
  download_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PackageTemplate {
  id: string;
  package_id: string;
  title: string;
  description: string | null;
  category: string | null;
  download_url: string;
  preview_url: string | null;
  thumbnail_url?: string | null;
  version: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PackageModule {
  id: string;
  package_id: string;
  title: string;
  category: string | null;
  description: string | null;
  thumbnail_url: string | null;
  prompt_content: string;
  preview_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PackageMember {
  id: string;
  package_id: string;
  user_id: string;
  member_profile_id: string | null;
  source: 'order' | 'manual' | 'tier';
  order_id: string | null;
  granted_at: string;
  expires_at: string | null;
  created_at: string;
  packages?: PackageProduct | null;
}

export interface LicenseKey {
  id: string;
  package_member_id: string;
  license_key: string;
  status: 'active' | 'revoked';
  max_devices: number;
  created_at: string;
  updated_at: string;
}

export interface MyPackage {
  membership: PackageMember;
  pkg: PackageProduct;
  itemCount: number;
  /** Jumlah isi yang sudah ditandai selesai oleh member ini. */
  completedCount: number;
  /** False bila tabel progres belum ada (migrasi belum dijalankan). */
  progressAvailable: boolean;
}

/** Progres tampil kecuali admin mematikannya; kolom belum ada = tampil. */
export function packageShowsProgress(pkg: PackageProduct | null | undefined): boolean {
  return pkg?.show_progress !== false;
}

export function slugifyPackage(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function formatRupiah(value: number | null | undefined): string {
  return 'Rp ' + Number(value || 0).toLocaleString('id-ID');
}

/**
 * Ambil ID video dari URL YouTube (watch / youtu.be / shorts / embed / live).
 * Null bila bukan URL YouTube yang valid.
 */
export function youtubeVideoId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.split('/').filter(Boolean)[0] || null;
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else {
        const parts = u.pathname.split('/').filter(Boolean);
        if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) id = parts[1] || null;
      }
    }
    return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** Paket yang dimiliki member yang sedang login. */
export function useMyPackages() {
  return useQuery({
    queryKey: ['my-packages'],
    queryFn: async (): Promise<MyPackage[]> => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return [];

      // Klaim order bundle lunas yang mungkin belum terhubung (mis. beli sebelum daftar)
      await (supabase.rpc as any)('claim_my_paid_packages');

      const { data, error } = await (supabase as any)
        .from('package_members')
        .select('*, packages(*)')
        .eq('user_id', auth.user.id)
        .order('granted_at', { ascending: false });
      if (error) throw error;

      const memberships = ((data || []) as PackageMember[]).filter(
        (m) => m.packages && m.packages.is_active && (!m.expires_at || new Date(m.expires_at) > new Date()),
      );

      const counts = await Promise.all(
        memberships.map(async (m) => {
          const { count } = await (supabase as any)
            .from('package_items')
            .select('id', { count: 'exact', head: true })
            .eq('package_id', m.package_id);
          return count || 0;
        }),
      );

      // Progres selesai per paket. Bila tabelnya belum ada (migrasi
      // create_package_progress belum dijalankan), halaman tetap tampil
      // tanpa bar progres.
      let progressAvailable = true;
      const completedByPackage = new Map<string, number>();
      if (memberships.length > 0) {
        const { data: progressRows, error: progressError } = await (supabase as any)
          .from('package_item_progress')
          .select('package_id')
          .eq('user_id', auth.user.id)
          .in('package_id', memberships.map((m) => m.package_id));
        if (progressError) {
          progressAvailable = false;
        } else {
          (progressRows || []).forEach((row: { package_id: string }) => {
            completedByPackage.set(row.package_id, (completedByPackage.get(row.package_id) || 0) + 1);
          });
        }
      }

      return memberships.map((m, i) => ({
        membership: m,
        pkg: m.packages as PackageProduct,
        itemCount: counts[i],
        completedCount: Math.min(completedByPackage.get(m.package_id) || 0, counts[i]),
        progressAvailable,
      }));
    },
  });
}

/** Detail satu paket milik member: paket, isi, dan kunci lisensi. */
export function useMyPackageDetail(packageId: string | undefined) {
  return useQuery({
    queryKey: ['my-package', packageId],
    enabled: !!packageId,
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error('Silakan login dulu.');

      await (supabase.rpc as any)('claim_my_paid_packages');

      const { data: membership, error: mErr } = await (supabase as any)
        .from('package_members')
        .select('*, packages(*)')
        .eq('package_id', packageId)
        .eq('user_id', auth.user.id)
        .maybeSingle();
      if (mErr) throw mErr;
      if (!membership || !membership.packages) {
        return {
          membership: null, pkg: null, items: [] as PackageItem[],
          license: null as LicenseKey | null,
          completedItemIds: [] as string[], progressAvailable: false,
          templates: [] as PackageTemplate[], templatesAvailable: false,
          modules: [] as PackageModule[], modulesAvailable: false,
          skillVariants: [] as PackageSkillVariant[], skillVariantsAvailable: false,
        };
      }

      const [itemsRes, licenseRes, progressRes, templatesRes, modulesRes] = await Promise.all([
        (supabase as any)
          .from('package_items')
          .select('*')
          .eq('package_id', packageId)
          .order('order_index', { ascending: true }),
        (supabase as any)
          .from('license_keys')
          .select('*')
          .eq('package_member_id', membership.id)
          .maybeSingle(),
        // Gagal wajar bila migrasi progres belum dijalankan: halaman tetap
        // tampil, hanya tanpa penanda selesai.
        (supabase as any)
          .from('package_item_progress')
          .select('package_item_id')
          .eq('user_id', auth.user.id)
          .eq('package_id', packageId),
        // Bonus template & source code. Gagal wajar bila migrasi
        // create_package_templates belum dijalankan: bagian template
        // disembunyikan, halaman paket tetap tampil seperti sebelumnya.
        (supabase as any)
          .from('package_templates')
          .select('*')
          .eq('package_id', packageId)
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        // Library modul (katalog prompt siap salin). Gagal wajar bila migrasi
        // create_package_modules belum dijalankan: bagian library
        // disembunyikan, halaman paket tetap tampil seperti sebelumnya.
        (supabase as any)
          .from('package_modules')
          .select('*')
          .eq('package_id', packageId)
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
      ]);
      if (itemsRes.error) throw itemsRes.error;

      // Varian Skill per AI untuk item-item paket ini. Gagal wajar bila
      // migrasi video+varian belum dijalankan: member melihat skill utama
      // seperti sebelumnya.
      const itemIds = ((itemsRes.data || []) as PackageItem[]).map((i) => i.id);
      const variantsRes = itemIds.length
        ? await (supabase as any)
            .from('package_item_skill_variants')
            .select('*')
            .in('item_id', itemIds)
            .eq('is_active', true)
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: true })
        : { data: [], error: null };

      return {
        membership: membership as PackageMember,
        pkg: membership.packages as PackageProduct,
        items: (itemsRes.data || []) as PackageItem[],
        license: (licenseRes.data || null) as LicenseKey | null,
        completedItemIds: progressRes.error
          ? [] as string[]
          : ((progressRes.data || []) as { package_item_id: string }[]).map((r) => r.package_item_id),
        progressAvailable: !progressRes.error,
        templates: templatesRes.error ? [] as PackageTemplate[] : ((templatesRes.data || []) as PackageTemplate[]),
        templatesAvailable: !templatesRes.error,
        modules: modulesRes.error ? [] as PackageModule[] : ((modulesRes.data || []) as PackageModule[]),
        modulesAvailable: !modulesRes.error,
        skillVariants: variantsRes.error
          ? [] as PackageSkillVariant[]
          : ((variantsRes.data || []) as PackageSkillVariant[]),
        skillVariantsAvailable: !variantsRes.error,
      };
    },
  });
}

/** Ambil isi skill lewat RPC (hanya pemilik paket / admin). */
export async function fetchPackageSkillContent(packageId: string, skillId: string) {
  const { data, error } = await (supabase.rpc as any)('get_package_skill_content', {
    p_package_id: packageId,
    p_skill_id: skillId,
  });
  if (error) throw error;
  return data as { title: string; skill_content: string };
}

/** Ambil isi skill katalog untuk satu varian lewat RPC (pemilik paket / admin). */
export async function fetchPackageVariantSkillContent(variantId: string) {
  const { data, error } = await (supabase.rpc as any)('get_package_variant_skill_content', {
    p_variant_id: variantId,
  });
  if (error) throw error;
  return data as { title: string; skill_content: string };
}

/** Tandai / batalkan tanda selesai satu isi paket (progres member). */
export function useTogglePackageItemProgress(packageId: string | undefined) {
  const { toast } = useToast();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, completed }: { itemId: string; completed: boolean }) => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user || !packageId) throw new Error('Silakan login dulu.');
      if (completed) {
        const { error } = await (supabase as any)
          .from('package_item_progress')
          .upsert(
            { user_id: auth.user.id, package_id: packageId, package_item_id: itemId },
            { onConflict: 'user_id,package_item_id', ignoreDuplicates: true },
          );
        if (error) throw error;
      } else {
        const { error } = await (supabase as any)
          .from('package_item_progress')
          .delete()
          .eq('user_id', auth.user.id)
          .eq('package_item_id', itemId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-package', packageId] });
      qc.invalidateQueries({ queryKey: ['my-packages'] });
    },
    onError: (e: any) => toast({
      title: 'Progres belum tersimpan',
      description: e.message?.includes('package_item_progress')
        ? 'Fitur progres sedang disiapkan admin. Coba lagi nanti ya.'
        : 'Coba lagi sebentar lagi ya.',
      variant: 'destructive',
    }),
  });
}


/**
 * Katalog paket aktif untuk etalase member (kartu terkunci).
 * Hanya metadata publik yang memang terbaca untuk halaman jualan;
 * isi package_items tetap hanya untuk pemilik/admin (RLS tidak dilonggarkan).
 */
export function useActivePackagesCatalog() {
  return useQuery({
    queryKey: ['active-packages-catalog'],
    queryFn: async (): Promise<PackageProduct[]> => {
      const { data, error } = await (supabase as any)
        .from('packages')
        .select('id, slug, title, description, image_url, price, original_price, has_license, is_active, order_index, created_at, updated_at')
        .eq('is_active', true)
        .order('order_index', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as PackageProduct[];
    },
  });
}

/** Paket publik aktif berdasarkan slug (halaman jualan). */
export function usePublicPackage(slug: string | undefined) {
  return useQuery({
    queryKey: ['public-package', slug],
    enabled: !!slug,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('packages')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();
      if (error) throw error;
      return (data || null) as PackageProduct | null;
    },
  });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export function useAdminPackages() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-packages'] });

  const packagesQuery = useQuery({
    queryKey: ['admin-packages'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('packages')
        .select('*')
        .order('order_index', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as PackageProduct[];
    },
  });

  const createPackage = useMutation({
    mutationFn: async (payload: Partial<PackageProduct>) => {
      let { data, error } = await (supabase as any).from('packages').insert(payload).select().single();
      // Kolom show_progress belum ada (migrasi progres belum dijalankan):
      // simpan tanpa kolom itu supaya admin tetap bisa bekerja.
      if (error && error.message?.includes('show_progress')) {
        const { show_progress: _ignored, ...rest } = payload;
        ({ data, error } = await (supabase as any).from('packages').insert(rest).select().single());
      }
      if (error) throw error;
      return data as PackageProduct;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Paket berhasil dibuat' }); },
    onError: (e: any) => toast({ title: 'Gagal membuat paket', description: e.message, variant: 'destructive' }),
  });

  const updatePackage = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<PackageProduct>) => {
      let { error } = await (supabase as any).from('packages').update(updates).eq('id', id);
      if (error && error.message?.includes('show_progress')) {
        const { show_progress: _ignored, ...rest } = updates;
        ({ error } = await (supabase as any).from('packages').update(rest).eq('id', id));
      }
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Paket berhasil diperbarui' }); },
    onError: (e: any) => toast({ title: 'Gagal memperbarui paket', description: e.message, variant: 'destructive' }),
  });

  const deletePackage = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from('packages').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Paket berhasil dihapus' }); },
    onError: (e: any) => toast({ title: 'Gagal menghapus paket', description: e.message, variant: 'destructive' }),
  });

  return { packagesQuery, createPackage, updatePackage, deletePackage };
}

export function useAdminPackageItems(packageId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-package-items', packageId] });

  const itemsQuery = useQuery({
    queryKey: ['admin-package-items', packageId],
    enabled: !!packageId,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('package_items')
        .select('*')
        .eq('package_id', packageId)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return (data || []) as PackageItem[];
    },
  });

  const createItem = useMutation({
    mutationFn: async (payload: Partial<PackageItem>) => {
      let { data, error } = await (supabase as any).from('package_items').insert(payload).select().single();
      if (error && error.message?.includes('youtube_url')) {
        if (payload.youtube_url) {
          throw new Error('Kolom video belum ada. Jalankan migrasi create_package_video_varian.sql di Supabase dulu.');
        }
        const { youtube_url: _ignored, ...rest } = payload;
        ({ data, error } = await (supabase as any).from('package_items').insert(rest).select().single());
      }
      if (error) throw error;
      return data as PackageItem;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Isi paket ditambahkan' }); },
    onError: (e: any) => toast({ title: 'Gagal menambah isi paket', description: e.message, variant: 'destructive' }),
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<PackageItem>) => {
      let { error } = await (supabase as any).from('package_items').update(updates).eq('id', id);
      if (error && error.message?.includes('youtube_url')) {
        if (updates.youtube_url) {
          throw new Error('Kolom video belum ada. Jalankan migrasi create_package_video_varian.sql di Supabase dulu.');
        }
        const { youtube_url: _ignored, ...rest } = updates;
        ({ error } = await (supabase as any).from('package_items').update(rest).eq('id', id));
      }
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Isi paket diperbarui' }); },
    onError: (e: any) => toast({ title: 'Gagal memperbarui isi paket', description: e.message, variant: 'destructive' }),
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from('package_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Isi paket dihapus' }); },
    onError: (e: any) => toast({ title: 'Gagal menghapus isi paket', description: e.message, variant: 'destructive' }),
  });

  return { itemsQuery, createItem, updateItem, deleteItem };
}

export interface PackageOwner extends PackageMember {
  full_name?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  license_key?: string | null;
  license_status?: string | null;
}

export function useAdminPackageOwners(packageId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-package-owners', packageId] });

  const ownersQuery = useQuery({
    queryKey: ['admin-package-owners', packageId],
    enabled: !!packageId,
    queryFn: async (): Promise<PackageOwner[]> => {
      const { data, error } = await (supabase as any)
        .from('package_members')
        .select('*')
        .eq('package_id', packageId)
        .order('granted_at', { ascending: false });
      if (error) throw error;
      const members = (data || []) as PackageMember[];
      if (members.length === 0) return [];

      const profileIds = members.map((m) => m.member_profile_id).filter(Boolean) as string[];
      const memberIds = members.map((m) => m.id);
      const [profilesRes, licensesRes] = await Promise.all([
        profileIds.length
          ? (supabase as any).from('member_profiles').select('id, full_name, whatsapp').in('id', profileIds)
          : Promise.resolve({ data: [] }),
        (supabase as any).from('license_keys').select('*').in('package_member_id', memberIds),
      ]);

      const profileMap = new Map<string, any>((profilesRes.data || []).map((p: any) => [p.id, p]));
      const licenseMap = new Map<string, any>((licensesRes.data || []).map((l: any) => [l.package_member_id, l]));

      return members.map((m) => ({
        ...m,
        full_name: m.member_profile_id ? profileMap.get(m.member_profile_id)?.full_name : null,
        whatsapp: m.member_profile_id ? profileMap.get(m.member_profile_id)?.whatsapp : null,
        license_key: licenseMap.get(m.id)?.license_key || null,
        license_status: licenseMap.get(m.id)?.status || null,
      }));
    },
  });

  const grantAccess = useMutation({
    mutationFn: async (payload: { package_id: string; user_id: string; member_profile_id: string }) => {
      const { error } = await (supabase as any)
        .from('package_members')
        .insert({ ...payload, source: 'manual' });
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Akses paket diberikan' }); },
    onError: (e: any) => toast({
      title: 'Gagal memberi akses',
      description: e.message?.includes('duplicate') || e.code === '23505'
        ? 'Member ini sudah punya akses ke paket tersebut.'
        : e.message,
      variant: 'destructive',
    }),
  });

  const revokeAccess = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from('package_members').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Akses paket dicabut' }); },
    onError: (e: any) => toast({ title: 'Gagal mencabut akses', description: e.message, variant: 'destructive' }),
  });

  return { ownersQuery, grantAccess, revokeAccess };
}

export interface PackagePendingGrant {
  id: string;
  package_id: string;
  email: string;
  source: 'manual' | 'order';
  order_id: string | null;
  note: string | null;
  claimed_at: string | null;
  claimed_user_id: string | null;
  created_at: string;
}

/** Akses pending via email: untuk pembeli yang belum jadi member. */
export function useAdminPackagePendingGrants(packageId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-package-pending-grants', packageId] });
    qc.invalidateQueries({ queryKey: ['admin-package-owners', packageId] });
  };

  const pendingQuery = useQuery({
    queryKey: ['admin-package-pending-grants', packageId],
    enabled: !!packageId,
    queryFn: async (): Promise<PackagePendingGrant[]> => {
      const { data, error } = await (supabase as any)
        .from('package_pending_grants')
        .select('*')
        .eq('package_id', packageId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as PackagePendingGrant[];
    },
  });

  const addPendingGrants = useMutation({
    mutationFn: async (emails: string[]) => {
      const rows = emails.map((email) => ({
        package_id: packageId,
        email,
        source: 'manual',
      }));
      const { data, error } = await (supabase as any)
        .from('package_pending_grants')
        .upsert(rows, { onConflict: 'package_id,email', ignoreDuplicates: true })
        .select('id');
      if (error) throw error;
      const added = (data || []).length;
      return { added, skipped: emails.length - added };
    },
    onSuccess: () => invalidate(),
    onError: (e: any) => toast({
      title: 'Gagal menambah akses pending',
      description: e.message?.includes('package_pending_grants')
        ? 'Pastikan migrasi create_package_pending_grants.sql sudah dijalankan di Supabase.'
        : e.message,
      variant: 'destructive',
    }),
  });

  const deletePendingGrant = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from('package_pending_grants')
        .delete()
        .eq('id', id)
        .is('claimed_at', null);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Akses pending dihapus' }); },
    onError: (e: any) => toast({ title: 'Gagal menghapus akses pending', description: e.message, variant: 'destructive' }),
  });

  return { pendingQuery, addPendingGrants, deletePendingGrant };
}

/** CRUD bonus template & source code per paket (admin). */
export function useAdminPackageTemplates(packageId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-package-templates', packageId] });
    qc.invalidateQueries({ queryKey: ['admin-package-template-counts'] });
  };
  const migrationHint = (e: any) =>
    e?.message?.includes('package_templates')
      ? 'Pastikan migrasi create_package_templates.sql sudah dijalankan di Supabase.'
      : e?.message;

  const templatesQuery = useQuery({
    queryKey: ['admin-package-templates', packageId],
    enabled: !!packageId,
    queryFn: async (): Promise<PackageTemplate[]> => {
      const { data, error } = await (supabase as any)
        .from('package_templates')
        .select('*')
        .eq('package_id', packageId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []) as PackageTemplate[];
    },
  });

  const createTemplate = useMutation({
    mutationFn: async (payload: Partial<PackageTemplate>) => {
      const { error } = await (supabase as any).from('package_templates').insert(payload);
      if (error && /thumbnail_url/.test(error.message || '')) {
        const { thumbnail_url: _drop, ...rest } = payload;
        const retry = await (supabase as any).from('package_templates').insert(rest);
        if (retry.error) throw retry.error;
        toast({ title: 'Template tersimpan tanpa thumbnail', description: 'Jalankan add_package_template_thumbnail.sql di Supabase agar thumbnail bisa disimpan.' });
        return;
      }
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Template ditambahkan' }); },
    onError: (e: any) => toast({ title: 'Gagal menambah template', description: migrationHint(e), variant: 'destructive' }),
  });

  const updateTemplate = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<PackageTemplate>) => {
      const { error } = await (supabase as any).from('package_templates').update(updates).eq('id', id);
      if (error && /thumbnail_url/.test(error.message || '')) {
        const { thumbnail_url: _drop, ...rest } = updates;
        if (Object.keys(rest).length) {
          const retry = await (supabase as any).from('package_templates').update(rest).eq('id', id);
          if (retry.error) throw retry.error;
        }
        toast({ title: 'Tersimpan tanpa thumbnail', description: 'Jalankan add_package_template_thumbnail.sql di Supabase agar thumbnail bisa disimpan.' });
        return;
      }
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Template diperbarui' }); },
    onError: (e: any) => toast({ title: 'Gagal memperbarui template', description: migrationHint(e), variant: 'destructive' }),
  });

  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from('package_templates').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Template dihapus' }); },
    onError: (e: any) => toast({ title: 'Gagal menghapus template', description: migrationHint(e), variant: 'destructive' }),
  });

  return { templatesQuery, createTemplate, updateTemplate, deleteTemplate };
}

/** Jumlah template per paket untuk daftar admin; kosong bila migrasi belum jalan. */
export function useAdminPackageTemplateCounts() {
  return useQuery({
    queryKey: ['admin-package-template-counts'],
    queryFn: async (): Promise<Record<string, { total: number; active: number }>> => {
      const { data, error } = await (supabase as any)
        .from('package_templates')
        .select('package_id, is_active');
      if (error) return {};
      const counts: Record<string, { total: number; active: number }> = {};
      ((data || []) as { package_id: string; is_active: boolean }[]).forEach((row) => {
        if (!counts[row.package_id]) counts[row.package_id] = { total: 0, active: 0 };
        counts[row.package_id].total += 1;
        if (row.is_active) counts[row.package_id].active += 1;
      });
      return counts;
    },
  });
}

/** CRUD library modul (katalog prompt siap salin) per paket (admin). */
export function useAdminPackageModules(packageId: string | null) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-package-modules', packageId] });
    qc.invalidateQueries({ queryKey: ['admin-package-module-counts'] });
  };
  const migrationHint = (e: any) =>
    e?.message?.includes('package_modules')
      ? 'Pastikan migrasi create_package_modules.sql sudah dijalankan di Supabase.'
      : e?.message;

  const modulesQuery = useQuery({
    queryKey: ['admin-package-modules', packageId],
    enabled: !!packageId,
    queryFn: async (): Promise<PackageModule[]> => {
      const { data, error } = await (supabase as any)
        .from('package_modules')
        .select('*')
        .eq('package_id', packageId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []) as PackageModule[];
    },
  });

  const createModule = useMutation({
    mutationFn: async (payload: Partial<PackageModule>) => {
      const { error } = await (supabase as any).from('package_modules').insert(payload);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Modul ditambahkan' }); },
    onError: (e: any) => toast({ title: 'Gagal menambah modul', description: migrationHint(e), variant: 'destructive' }),
  });

  const updateModule = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<PackageModule>) => {
      const { error } = await (supabase as any).from('package_modules').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Modul diperbarui' }); },
    onError: (e: any) => toast({ title: 'Gagal memperbarui modul', description: migrationHint(e), variant: 'destructive' }),
  });

  const deleteModule = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from('package_modules').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast({ title: 'Modul dihapus' }); },
    onError: (e: any) => toast({ title: 'Gagal menghapus modul', description: migrationHint(e), variant: 'destructive' }),
  });

  return { modulesQuery, createModule, updateModule, deleteModule };
}

/** Jumlah modul library per paket untuk daftar admin; kosong bila migrasi belum jalan. */
export function useAdminPackageModuleCounts() {
  return useQuery({
    queryKey: ['admin-package-module-counts'],
    queryFn: async (): Promise<Record<string, { total: number; active: number }>> => {
      const { data, error } = await (supabase as any)
        .from('package_modules')
        .select('package_id, is_active');
      if (error) return {};
      const counts: Record<string, { total: number; active: number }> = {};
      ((data || []) as { package_id: string; is_active: boolean }[]).forEach((row) => {
        if (!counts[row.package_id]) counts[row.package_id] = { total: 0, active: 0 };
        counts[row.package_id].total += 1;
        if (row.is_active) counts[row.package_id].active += 1;
      });
      return counts;
    },
  });
}

/** CRUD varian Skill per AI untuk item-item satu paket (admin). */
export function useAdminPackageSkillVariants(itemIds: string[]) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const key = ['admin-package-skill-variants', itemIds.join(',')];
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-package-skill-variants'] });
  const migrationHint = (e: any) =>
    e?.message?.includes('package_item_skill_variants')
      ? 'Pastikan migrasi create_package_video_varian.sql sudah dijalankan di Supabase.'
      : e?.message;

  const variantsQuery = useQuery({
    queryKey: key,
    enabled: itemIds.length > 0,
    queryFn: async (): Promise<PackageSkillVariant[]> => {
      const { data, error } = await (supabase as any)
        .from('package_item_skill_variants')
        .select('*')
        .in('item_id', itemIds)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []) as PackageSkillVariant[];
    },
  });

  const createVariant = useMutation({
    mutationFn: async (payload: Partial<PackageSkillVariant>) => {
      const { data, error } = await (supabase as any)
        .from('package_item_skill_variants').insert(payload).select().single();
      if (error) throw error;
      return data as PackageSkillVariant;
    },
    onSuccess: invalidate,
    onError: (e: any) => toast({ title: 'Gagal menambah varian skill', description: migrationHint(e), variant: 'destructive' }),
  });

  const updateVariant = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<PackageSkillVariant>) => {
      const { error } = await (supabase as any)
        .from('package_item_skill_variants').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e: any) => toast({ title: 'Gagal memperbarui varian skill', description: migrationHint(e), variant: 'destructive' }),
  });

  const deleteVariant = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from('package_item_skill_variants').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e: any) => toast({ title: 'Gagal menghapus varian skill', description: migrationHint(e), variant: 'destructive' }),
  });

  return { variantsQuery, createVariant, updateVariant, deleteVariant };
}
