import type { NextConfig } from 'next';

// Хараахан шилжүүлээгүй хуудсууд public/ дотор хуучнаараа байна.
// Цэвэр хаягаар (/hicheel г.м.) нээгдэхийн тулд дотооддоо .html файл руу чиглүүлнэ.
// Хуудсыг шилжүүлмэгц эндээс хасаад redirects-д хуучин .html хаягийг нь нэмнэ.
const LEGACY_PAGES = ['minii-hicheel', 'hicheel', 'nevtreh'];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Шилжүүлсэн хуудсуудын хуучин хаяг
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/surgalt.html', destination: '/surgalt', permanent: true },
      { source: '/delguur.html', destination: '/delguur', permanent: true },
      { source: '/uulzalt.html', destination: '/uulzalt', permanent: true }
    ];
  },
  async rewrites() {
    return LEGACY_PAGES.map((page) => ({ source: `/${page}`, destination: `/${page}.html` }));
  }
};

export default nextConfig;
