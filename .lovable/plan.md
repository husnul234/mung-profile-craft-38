

# Plan: Warna Berbeda untuk TierBadge dan Container Materi

## Perubahan

### 1. `src/components/member/TierBadge.tsx`
Update warna tier agar lebih kontras dan mudah diidentifikasi:
- **FREE**: Hijau (bg-emerald-500/20, text-emerald-500, border-emerald-500/30)
- **PREMIUM**: Biru/Ungu (bg-blue-500/20, text-blue-400, border-blue-500/30)
- **VIP**: Emas/Amber (tetap, sudah bagus)

### 2. `src/pages/AdminPromoMaterials.tsx`
Tambahkan warna border kiri (left border accent) pada container setiap materi berdasarkan tier:
- FREE → `border-l-4 border-l-emerald-500`
- PREMIUM → `border-l-4 border-l-blue-500`
- VIP → `border-l-4 border-l-amber-500`

### 3. `src/components/member/MaterialCard.tsx`
Tambahkan warna border kiri yang sama pada kartu materi di dashboard member.

### 4. `src/pages/MemberDashboard.tsx`
Tidak perlu diubah — warna otomatis mengikuti perubahan TierBadge dan MaterialCard.

## Files

| File | Perubahan |
|---|---|
| `src/components/member/TierBadge.tsx` | Update warna FREE (hijau) dan PREMIUM (biru) |
| `src/pages/AdminPromoMaterials.tsx` | Tambah border-l warna berdasarkan tier pada AccordionItem materi |
| `src/components/member/MaterialCard.tsx` | Tambah border-l warna berdasarkan tier pada Card |

