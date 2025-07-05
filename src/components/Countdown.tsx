
import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownProps {
  targetDate: string; // format: YYYY-MM-DD
}

export function Countdown({ targetDate }: CountdownProps) {
  const calculateTimeLeft = () => {
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }

    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearTimeout(timer);
  });

  const formatNumber = (num: number) => {
    return num < 10 ? `0${num}` : num.toString();
  };

  if (timeLeft.days < 0) {
    return <div className="text-white text-center">Deadline telah berakhir</div>;
  }

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-1 mb-1 text-yellow-300">
        <Clock className="w-4 h-4" />
        <span className="text-sm font-medium">Deadline:</span>
      </div>
      
      <div className="grid grid-cols-4 gap-1 text-center mb-2">
        <div className="flex flex-col">
          <div className="bg-purple-900/60 text-white px-2 py-1 rounded-sm font-bold">
            {formatNumber(timeLeft.days)}
          </div>
          <span className="text-xs text-white/80">Hari</span>
        </div>
        <div className="flex flex-col">
          <div className="bg-purple-900/60 text-white px-2 py-1 rounded-sm font-bold">
            {formatNumber(timeLeft.hours)}
          </div>
          <span className="text-xs text-white/80">Jam</span>
        </div>
        <div className="flex flex-col">
          <div className="bg-purple-900/60 text-white px-2 py-1 rounded-sm font-bold">
            {formatNumber(timeLeft.minutes)}
          </div>
          <span className="text-xs text-white/80">Menit</span>
        </div>
        <div className="flex flex-col">
          <div className="bg-purple-900/60 text-white px-2 py-1 rounded-sm font-bold">
            {formatNumber(timeLeft.seconds)}
          </div>
          <span className="text-xs text-white/80">Detik</span>
        </div>
      </div>
    </div>
  );
}

export default Countdown;
