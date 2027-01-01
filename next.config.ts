import type { NextConfig } from 'next';

// Хараахан шилжүүлээгүй хуудсууд public/ дотор хуучнаараа байна.
// Цэвэр хаягаар (/hicheel г.м.) нээгдэхийн тулд дотооддоо .html файл руу чиглүүлнэ.
// Хуудсыг шилжүүлмэгц эндээс хасаад redirects-д хуучин .html хаягийг нь нэмнэ.
const LEGACY_PAGES = ['minii-hicheel', 'hicheel', 'nevtreh'];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Татагдах PDF-ийн нэр. Холбоос дахь download="..." Vercel дээр үйлчилдэггүй (сервер нэрийг өөрөө илгээдэг)
        source: '/shildeg-jil-2027/downloads/Ergen_harah_2026_2027.pdf',
        headers: [
          {
            key: 'Content-Disposition',
            value: `attachment; filename="Ergen_dugneh_ni_2026.pdf"; filename*=UTF-8''${encodeURIComponent('Эргэн дүгнэх нь 2026.pdf')}`
          }
        ]
      },
      {
        source: '/uurchlult-2027/downloads/Oorchlolt_2027_Workbook.pdf',
        headers: [
          {
            key: 'Content-Disposition',
            value: `attachment; filename="Oorchlolt_2027_Workbook.pdf"; filename*=UTF-8''${encodeURIComponent('Өөрчлөлт 2027 ажлын дэвтэр.pdf')}`
          }
        ]
      }
    ];
  },
  async redirects() {
    return [
      // Шилжүүлсэн хуудсуудын хуучин хаяг
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/surgalt.html', destination: '/surgalt', permanent: true },
      { source: '/delguur.html', destination: '/delguur', permanent: true },
      { source: '/uulzalt.html', destination: '/uulzalt', permanent: true },
      // Улирлын хуудасны хуучин хаяг, хуучин бие даасан хувилбар. Хуучин дэвтрийн PDF public/shildeg-jil-2027/ дотор хэвээр
      { source: '/shildeg-jil-2027', destination: '/uurchlult-2027', permanent: true },
      { source: '/shildeg-jil-2027/index.html', destination: '/uurchlult-2027', permanent: true }
    ];
  },
  async rewrites() {
    return LEGACY_PAGES.map((page) => ({ source: `/${page}`, destination: `/${page}.html` }));
  }
};

export default nextConfig;
