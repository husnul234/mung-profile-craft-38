
import React from 'react';

export function Footer() {
  return (
    <div className="mt-6 pb-6">
      {/* Social Media Names */}
      <div className="flex justify-center space-x-6 mb-4">
        <a 
          href="https://www.facebook.com/abu.athif.9/" 
          className="text-white hover:text-blue-300 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="text-sm">Facebook</span>
        </a>
        <a 
          href="https://www.instagram.com/pakhusnul.id/" 
          className="text-white hover:text-blue-300 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="text-sm">Instagram</span>
        </a>
        <a 
          href="https://www.threads.com/@pakhusnul.id" 
          className="text-white hover:text-blue-300 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="text-sm">Threads</span>
        </a>
        <a 
          href="https://www.tiktok.com/@miztergood" 
          className="text-white hover:text-blue-300 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="text-sm">TikTok</span>
        </a>
      </div>
      
      {/* Copyright */}
      <div className="text-center text-white text-opacity-70 text-sm">
        © Digiproshop {new Date().getFullYear()}
      </div>
    </div>
  );
}

export default Footer;
