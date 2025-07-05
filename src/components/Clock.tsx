
import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon } from 'lucide-react';

export function Clock() {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => {
      clearInterval(timer);
    };
  }, []);
  
  const formatDate = () => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return currentTime.toLocaleDateString('id-ID', options);
  };
  
  const formatTime = () => {
    return currentTime.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };
  
  return (
    <div className="flex flex-col items-center justify-center text-white text-opacity-80 animate-fade-in">
      <div className="flex items-center justify-center mb-1">
        <ClockIcon className="w-4 h-4 mr-2" />
        <span className="text-sm">{formatDate()}</span>
      </div>
      <div className="text-lg font-semibold">{formatTime()}</div>
    </div>
  );
}

export default Clock;
