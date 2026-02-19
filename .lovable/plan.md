
# Tambah Tombol Kembali ke Halaman Utama di Bank Prompt

## Masalah
Halaman `/bank-prompt` tidak memiliki tombol untuk kembali ke halaman utama (`/`). User yang masuk ke Bank Prompt tidak bisa navigasi balik dengan mudah.

## Solusi
Tambahkan tombol "Kembali ke Beranda" di header halaman `BankPrompt.tsx`, di atas judul atau di sebelah kiri header, menggunakan icon `ArrowLeft` dan React Router `Link` ke `/`.

## File yang Diubah
- **`src/pages/BankPrompt.tsx`** - Tambah tombol navigasi kembali ke `/` di area header, mirip dengan tombol "Back to Dashboard" yang sudah ada di `BankPromptDetail.tsx`

## Detail Teknis
- Import `Link` dari react-router-dom dan `ArrowLeft` dari lucide-react
- Tambah `Button variant="ghost"` dengan icon ArrowLeft dan teks "Kembali ke Beranda" di dalam header, sebelum judul
