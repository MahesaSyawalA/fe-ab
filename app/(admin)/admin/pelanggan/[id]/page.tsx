import { PelangganDetailPageContainer } from '@/components/features/pelanggan/pelanggan-detail-container';

export default function AdminDetailPelangganPage() {
  return <PelangganDetailPageContainer basePath='/admin/pelanggan' canEdit={false} />;
}
