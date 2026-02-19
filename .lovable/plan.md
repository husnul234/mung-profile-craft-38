

# Fix: Link Resources Hardcoded di Halaman Publik

## Masalah
Di file `src/components/CompactResourcesCard.tsx`, ada **4 item resource yang di-hardcode** langsung di kode (baris 20-25):

- Product Mgmt Kit (link: '#')
- Bank Prompt AI (link: '#')
- Custom GPT Guide (link: '#')
- Learning Apps (link: '#')

Semua link-nya adalah `'#'` sehingga tidak berfungsi. Sementara resource dari database (yang dikelola di Admin Resources) sudah menggunakan link yang benar, tapi hanya muncul di kategori "Free Assets".

## Solusi
**Hapus semua item hardcoded** dan tampilkan **semua resource dari database saja**. Ini memastikan:
- Semua link berfungsi sesuai yang diatur di admin
- Admin punya kontrol penuh atas konten yang tampil
- Tidak ada duplikasi item

## Detail Teknis

### File yang diubah:
**`src/components/CompactResourcesCard.tsx`**

1. Hapus array `staticItems` (baris 20-25)
2. Hapus sistem tab/kategori (tools, free, tutorials) karena semua data sekarang dari satu sumber (tabel `free_resources`)
3. Tampilkan semua resource dari database sebagai list sederhana dengan icon dan link yang berfungsi
4. Pertahankan UI card dan styling yang sama (BentoCard, icon, hover effect)
5. Setiap item tetap berupa `<a>` tag dengan `href={item.link}` dan `target="_blank"`

### Tidak ada perubahan pada:
- Database / tabel `free_resources`
- Halaman Admin Resources
- Hook `useFreeResources`
- RLS policies

