
import React from 'react';

export function Footer() {
  return (
    <div className="mt-6 pb-6">
      {/* Copyright */}
      <div className="text-center text-white text-opacity-70 text-sm">
        © Digiproshop {new Date().getFullYear()}
      </div>
    </div>
  );
}

export default Footer;
