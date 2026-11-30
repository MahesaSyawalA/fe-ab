'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { EmptyState } from '@/components/ui/empty-state';
import { ListPageHeader } from '@/components/ui/list-page-header';
import { SearchFilterBar } from '@/components/ui/search-filter-bar';
import { AppPagination } from '@/components/ui/app-pagination';
import { normalizeRole } from '@/lib/rbac';
import {
  SquadCard,
  SquadCardSkeleton,
  SquadFilterModal,
  useSquadList,
} from './list';

interface SquadViewProps {
  basePath: string;
  canEdit?: boolean;
}

export function SquadView({ basePath, canEdit }: SquadViewProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const list = useSquadList();
  const [filterOpen, setFilterOpen] = React.useState(false);

  const normalizedRole = normalizeRole(session?.user?.role);
  const isAllowedToEdit = canEdit ?? normalizedRole !== 'admin';

  return (
    <div className='mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-5 pb-12'>
      <ListPageHeader
        title='Squad'
        subtitle='Kelola tim sales, wilayah operasional, dan supervisor'
        addLabel={isAllowedToEdit ? 'Tambah Squad' : ''}
        onAddClick={isAllowedToEdit ? () => router.push(`${basePath}/tambah`) : undefined}
      />

      <SearchFilterBar
        searchQuery={list.searchQuery}
        onSearchChange={list.setSearchQuery}
        placeholder='Cari nama squad, kode, atau wilayah...'
        onOpenFilterModal={() => setFilterOpen(true)}
        activeFilterCount={list.status === 'semua' ? 0 : 1}
      />

      <div className='grid w-full min-w-0 grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {list.isLoading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <SquadCardSkeleton key={idx} />
          ))
        ) : list.filteredList.length > 0 ? (
          list.filteredList.map((squad) => (
            <SquadCard
              key={squad.id_squad}
              squad={squad}
              onEdit={
                isAllowedToEdit
                  ? () => router.push(`${basePath}/${squad.id_squad}/edit`)
                  : undefined
              }
            />
          ))
        ) : (
          <EmptyState
            title='Tidak ada squad ditemukan'
            description={
              list.isError
                ? 'Gagal memuat data squad. Coba muat ulang halaman.'
                : 'Coba ubah kata kunci pencarian atau filter status.'
            }
          />
        )}
      </div>

      {!list.isLoading && !list.isError && list.filteredList.length > 0 && (
        <AppPagination
          page={list.page}
          totalPages={list.totalPages}
          onPageChange={list.setPage}
          meta={list.paginationMeta}
          total={list.total}
          limit={10}
        />
      )}

      <SquadFilterModal
        open={filterOpen}
        onOpenChange={setFilterOpen}
        status={list.status}
        onStatusChange={list.setStatus}
      />
    </div>
  );
}
