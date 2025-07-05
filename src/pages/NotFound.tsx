
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-mung-darkest">
      <div className="text-center p-6 rounded-lg bg-mung shadow-lg">
        <h1 className="text-4xl font-bold mb-4 text-white">404</h1>
        <p className="text-xl text-white text-opacity-80 mb-4">Oops! Halaman tidak ditemukan</p>
        <a href="/" className="text-white hover:text-gray-300 underline">
          Kembali ke Beranda
        </a>
      </div>
    </div>
  );
};

export default NotFound;
