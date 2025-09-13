import { useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

const indonesianNames = [
  'Ahmad Rizki', 'Siti Nurhaliza', 'Budi Santoso', 'Dewi Kartika', 'Eko Prasetyo',
  'Fitri Handayani', 'Galih Permana', 'Hana Susanti', 'Indra Wijaya', 'Jihan Amelia',
  'Kurnia Sari', 'Lukman Hakim', 'Maya Putri', 'Nugroho Adi', 'Okta Fitriani',
  'Putra Rahman', 'Qori Anisa', 'Rizal Fauzi', 'Shinta Devi', 'Taufik Hidayat',
  'Usman Nasir', 'Vina Cahaya', 'Wahyu Pratama', 'Xenia Anggraini', 'Yusuf Hartono',
  'Zahra Maharani', 'Andi Saputra', 'Bella Nuraini', 'Chandra Gunawan', 'Dina Safitri',
  'Erlangga Putra', 'Farah Amara', 'Gilang Ramadhan', 'Hesti Rahayu', 'Irfan Maulana',
  'Julia Permatasari', 'Kevin Ardiansyah', 'Laras Kumala', 'Mahendra Yudha', 'Nadya Sari',
  'Oscar Febrian', 'Priska Melati', 'Qasim Abdullah', 'Rina Wulandari', 'Sandi Pratama',
  'Tika Lestari', 'Umar Bakri', 'Vera Wijayanti', 'Winda Octavia', 'Yogi Setiawan',
  'Zulfa Azizah', 'Ario Nugroho', 'Citra Dewi', 'Deni Kurniawan', 'Eva Marlina'
];

interface SocialProofNotificationProps {
  isActive?: boolean;
}

export const SocialProofNotification = ({ isActive = true }: SocialProofNotificationProps) => {
  useEffect(() => {
    if (!isActive) return;

    const getRandomName = () => {
      const randomIndex = Math.floor(Math.random() * indonesianNames.length);
      return indonesianNames[randomIndex];
    };

    const getRandomInterval = () => {
      // Random interval between 15-45 seconds
      return Math.floor(Math.random() * (45000 - 15000 + 1)) + 15000;
    };

    const showNotification = () => {
      const randomName = getRandomName();
      toast({
        title: `${randomName} baru saja membeli Ecourse Vibe Coding for Teacher 🎉`,
        description: "Bergabunglah dengan komunitas pendidik inovatif!",
        duration: 4000,
        className: "bg-green-600 text-white border-green-500",
      });
    };

    // Initial delay of 10 seconds
    const initialTimeout = setTimeout(() => {
      showNotification();
      
      // Set up recurring notifications with random intervals
      const scheduleNext = () => {
        const interval = getRandomInterval();
        setTimeout(() => {
          showNotification();
          scheduleNext(); // Schedule the next one
        }, interval);
      };
      
      scheduleNext();
    }, 10000);

    return () => {
      clearTimeout(initialTimeout);
    };
  }, [isActive]);

  return null; // This component doesn't render anything visible
};