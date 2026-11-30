import { SquadView } from '@/components/features/squad/squad-view';

export default function AdminSquadPage() {
  return <SquadView basePath='/admin/squad' canEdit={false} />;
}
