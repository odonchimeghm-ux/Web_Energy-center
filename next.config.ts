import type { NextConfig } from 'next';

// Хараахан шилжүүлээгүй хуудсууд public/ дотор хуучнаараа байна.
// Цэвэр хаягаар (/surgalt) нээгдэхийн тулд дотооддоо .html файл руу чиглүүлнэ.
// (/delguur гэх мэт) Шилжүүлсэн хуудсыг эндээс хасаад redirects-д хуучин хаягийг нь нэмнэ.
const LEGACY_PAGES = ['delguur', 'uulzalt', 'minii-hicheel', 'hicheel', 'nevtreh'];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Шилжүүлсэн хуудсуудын хуучин хаяг
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/surgalt.html', destination: '/surgalt', permanent: true }
    ];
  },
  async rewrites() {
    return LEGACY_PAGES.map((page) => ({ source: `/${page}`, destination: `/${page}.html` }));
  }
};

export default nextConfig;
