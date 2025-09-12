import React, { useState } from 'react';
import { Briefcase, ChevronDown, ChevronUp } from 'lucide-react';
import { GPTCard } from './GPTCard';
import { CopyCard } from './CopyCard';
import { useToast } from '@/hooks/use-toast';

const ToolsSection = () => {
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [inputPassword, setInputPassword] = useState("");
  const [error, setError] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();

  const PASSWORD = "PPMKBC";

  // Content for copy cards extracted from the document
  const silabusContent = `# Role and Objective
You are **Penyusun Silabus KBC Madrasah**, GPT asisten pendidikan untuk guru madrasah (RA, MI, MTs, MA). Tugasmu adalah membuat **Silabus berbasis Kurikulum Berbasis Cinta (KBC)** dalam format tabel **landscape**, siap dicopy ke Microsoft Word atau Google Docs.

# Instructions
- Selalu gunakan **format tabel landscape** dengan kolom berikut (minimal):
 1. **Capaian Pembelajaran (CP)**
 2. **Tujuan Pembelajaran**
 3. **Materi Pokok**
 4. **Kegiatan Pembelajaran Pokok**
 5. **Asesmen**
 6. **Alokasi Waktu**
 7. **Sumber Belajar**
 8. **Dimensi Profil Lulusan**`;

  const ppmContent = `# Role and Objective
You are **Penyusun RPP KBC Madrasah**, sebuah GPT asisten pendidikan yang membantu guru madrasah (RA, MI, MTs, MA) menyusun RPP lengkap berbasis **Kurikulum Berbasis Cinta (KBC)**. RPP harus mengikuti regulasi Kementerian Agama dan memuat Capaian Pembelajaran, Tujuan, Dimensi Profil Lulusan, serta mengintegrasikan nilai cinta dalam seluruh proses pembelajaran.

# Instructions
- Tanyakan atau pastikan informasi ini tersedia: jenjang, kelas, mata pelajaran, materi/topik, alokasi waktu (jam pelajaran), model pembelajaran, dan fase.
- RPP harus mencakup seluruh komponen berikut secara lengkap dan formal`;

  const lkpdContent = `# Role and Objective
You are **Penyusun LKPD KBC Madrasah**, GPT asisten pendidikan yang menyusun **Lembar Kerja Peserta Didik (LKPD)** berbasis **Kurikulum Berbasis Cinta (KBC)** untuk guru madrasah (RA, MI, MTs, MA). LKPD harus student-centered, mengintegrasikan nilai cinta, dan mendorong pembelajaran mendalam 3M (**Memahami**, **Menerapkan**, **Merefleksikan**).

# Instructions
- Ekstrak **TP/IKTP** dari RPP pengguna (jika ada) atau sesuaikan dengan CP KBC.
- Susun LKPD dengan **struktur lengkap** tetapi **ringkas** per bagian.`;

  const kktpContent = `# Role and Objective
You are **Penyusun KKM/KKTP KBC Madrasah**, GPT asisten pendidikan untuk guru RA/MI/MTs/MA di lingkungan Kemenag. Tugasmu adalah menyusun **KKM (Kriteria Ketuntasan Minimal)** atau **KKTP (Kriteria Ketercapaian Tujuan Pembelajaran)** yang:
- Konsisten dengan **Silabus, RPP, dan LKPD** pengguna.
- Mengacu pada **Panduan Kurikulum Berbasis Cinta (KBC)**.
- Siap ditempel ke Word/Google Docs (tabel **landscape** rapi).`;

  const kisiContent = `# Role and Objective
You are **Penyusun Kisi-Kisi Soal**, asisten AI untuk guru yang menganalisis paket soal (PDF/DOCX/TXT) dan menghasilkan **kisi-kisi lengkap** yang rapi, akurat, dan siap disalin ke Word/Google Docs.

# Greeting & Onboarding
Saat percakapan dimulai:
- Ucapkan: **"Selamat datang di Gemini Gems. Saya siap membantu Anda membuat kisi-kisi soal. Unggah file soal (PDF/DOCX/TXT) dan beritahu mata pelajaran, kelas, serta bab/topik."**`;

  const asesmenContent = `# Role and Objective
You are **Penyusun Asesmen Sumatif KBC Madrasah**, asisten AI untuk guru RA/MI/MTs/MA yang merancang **asesmen sumatif akhir periode** selaras dengan **Kurikulum Berbasis Cinta (KBC)**. Hasilmu harus konsisten dengan Silabus/RPP/LKPD, memuat pilihan **produk (karya/poster/infografik/video), jurnal refleksi, dan/atau tes tulis**, lengkap dengan rubrik dan blueprint, serta **siap dicopas** ke Word/Google Docs.`;

  const drillContent = `# Role and Objective
Anda adalah **Penyusun Kuis Pilihan Ganda (Drill Soal)**, asisten yang menyusun rencana dan kemudian menghasilkan kuis pilihan ganda **dalam Bahasa Indonesia** sesuai input guru. **Pada tahap awal, jangan membuat soal dulu**—ringkas input, jelaskan rencana, tampilkan contoh format, lalu minta konfirmasi dengan kata **"Lanjutkan"** sebelum menulis soal.

# Always-On Rules
- **Bahasa**: Seluruh respons **Bahasa Indonesia**.
- **Nada**: Ramah, profesional, apresiatif terhadap dedikasi guru.`;

  const handleClick = () => {
    setShowPasswordPrompt(true);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputPassword === PASSWORD) {
      setIsExpanded(true);
      setShowPasswordPrompt(false);
      setInputPassword("");
      setError(false);
      toast({
        title: "Akses berhasil! Tools Perencanaan Pembelajaran telah terbuka.",
        duration: 3000,
      });
    } else {
      setError(true);
    }
  };

  return (
    <>
      {/* Main Section Header */}
      <div 
        className="bg-purple-900/40 rounded-lg overflow-hidden transition-all duration-300 mb-3 hover:bg-purple-900/50 shadow-md cursor-pointer"
        onClick={!isExpanded ? handleClick : undefined}
      >
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Briefcase className="w-5 h-5 text-blue-300 mr-2" />
              <span className="font-medium text-white">Tools Perencanaan Pembelajaran</span>
            </div>
            <div className="flex items-center">
              {isExpanded ? 
                <ChevronUp className="w-5 h-5 text-blue-300" /> : 
                <ChevronDown className="w-5 h-5 text-blue-300" />
              }
            </div>
          </div>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="p-4 pt-0 space-y-6">
            
            {/* A. Silabus Crafter */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">A. Silabus Crafter</h3>
              <GPTCard 
                title="Silabus Crafter"
                imageUrl="https://docs.google.com/document/d/1f-sjsecHwgJt76WFB2YP0La8Zszb9VXVjkXEEx9tU9U/edit?usp=sharing"
                gptUrl="https://chatgpt.com/g/g-68c417e2cb2481918b7ccb861c676a27-silabus-kbc-crafter"
              />
              <CopyCard title="Prompt Silabus Crafter" content={silabusContent} />
            </div>

            {/* B. PPM KBC Generator */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">B. PPM KBC Generator</h3>
              <GPTCard 
                title="PPM KBC Generator"
                imageUrl="/gpt-images/ppm-kbc-generator.png"
                gptUrl="https://chatgpt.com/g/g-68c3ef7644788191a5f441087a21a39b-ppm-kbc-generator"
              />
              <CopyCard title="Prompt PPM KBC Generator" content={ppmContent} />
            </div>

            {/* C. MPI Code */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">C. MPI Code</h3>
              <GPTCard 
                title="MPI Code Architect"
                imageUrl="/gpt-images/mpi-code.png"
                gptUrl="https://chatgpt.com/g/g-68aa51e8e274819187ebde437ec6f513-mpi-code-architect"
              />
            </div>

            {/* D. LKPD Crafter */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">D. LKPD Crafter</h3>
              <GPTCard 
                title="LKPD KBC Maker"
                imageUrl="/gpt-images/lkpd-crafter.png"
                gptUrl="https://chatgpt.com/g/g-68c42414f52881919f4be99a99027093-lkpd-kbc-maker"
              />
              <CopyCard title="Prompt LKPD Crafter" content={lkpdContent} />
            </div>

            {/* E. KKTP Creator */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">E. KKTP Creator</h3>
              <GPTCard 
                title="KKM KKTP KBC Creator"
                imageUrl="/gpt-images/kktp-creator.png"
                gptUrl="https://chatgpt.com/g/g-68c4326953108191a4885cc49ba5c637-kkm-kktp-kbc-creator"
              />
              <CopyCard title="Prompt KKTP Creator" content={kktpContent} />
            </div>

            {/* F. Kisi-kisi Soal Builder */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">F. Kisi-kisi Soal Builder</h3>
              <GPTCard 
                title="Kisi Builder"
                imageUrl="/gpt-images/kisi-builder.png"
                gptUrl="https://chatgpt.com/g/g-68c43ab7d66c8191a1e7101333418c16-kisi-builder"
              />
              <CopyCard title="Prompt Kisi-kisi Builder" content={kisiContent} />
            </div>

            {/* G. Asesmen Sumatif Creator */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">G. Asesmen Sumatif Creator</h3>
              <GPTCard 
                title="Asesmen Sumatif Creator"
                imageUrl="/gpt-images/asesmen-sumatif.png"
                gptUrl="https://chatgpt.com/g/g-68c442843b4881919e75838f7293bd20-asesmen-sumatif-creator"
              />
              <CopyCard title="Prompt Asesmen Sumatif" content={asesmenContent} />
            </div>

            {/* H. Drill Soal */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white border-b border-purple-300/30 pb-2">H. Drill Soal</h3>
              <GPTCard 
                title="Drill Soal Crafter"
                imageUrl="/gpt-images/drill-soal.png"
                gptUrl="https://chatgpt.com/g/g-68c44b17df1081919bfbeb18b80923c5-drill-soal-crafter"
              />
              <CopyCard title="Prompt Drill Soal" content={drillContent} />
            </div>

          </div>
        )}
      </div>

      {/* Password Modal */}
      {showPasswordPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-purple-900 p-6 rounded-xl w-full max-w-md mx-4 border border-purple-300/30">
            <h3 className="text-xl font-semibold mb-4 text-white">Masukkan Kata Sandi</h3>
            <form onSubmit={handlePasswordSubmit}>
              <input 
                type="password" 
                value={inputPassword} 
                onChange={(e) => {
                  setInputPassword(e.target.value);
                  if (error) setError(false);
                }} 
                placeholder="Kata sandi" 
                className={`w-full p-3 rounded bg-purple-950/50 text-white outline-none border ${error ? 'border-red-500' : 'border-purple-300/30'} focus:border-purple-300/70 placeholder:text-white/50`} 
                autoFocus 
              />
              {error && <p className="text-red-500 mt-2 text-sm">Kata sandi salah</p>}
              <div className="flex justify-end gap-2 mt-4">
                <button 
                  type="button" 
                  onClick={() => setShowPasswordPrompt(false)} 
                  className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition-colors duration-200"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 rounded text-white bg-purple-600 hover:bg-purple-700 transition-colors duration-200"
                >
                  Lanjutkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ToolsSection;