import { PelangganView } from '@/components/features/pelanggan/pelanggan-view';

export default function AdminPelangganPage() {
  return <PelangganView basePath='/admin/pelanggan' canAdd={false} />;
}
