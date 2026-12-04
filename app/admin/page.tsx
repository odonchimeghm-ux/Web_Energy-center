// /admin — бүтээгдэхүүн, суралцагчид, хичээлийг засах хэсэг (зөвхөн админ эрхтэй хэрэглэгчид).
// Хуудас өөрөө хөтөч дээр ажиллана; өгөгдлийг Supabase-ийн RLS хамгаална.
import type { Metadata } from 'next';
import AdminApp from '@/components/admin/AdminApp';

export const metadata: Metadata = {
  title: 'Админ · Энержи сэтгэл зүйн төв',
  robots: { index: false, follow: false }
};

export default function AdminPage() {
  return <AdminApp />;
}
