'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from '@heroui/react';
import {
  INITIAL_KANBAN_STAGES,
  AKTIVITAS_STAGE_CONFIG,
  KanbanStageColumn,
} from '@/constants/kanban-constants';
import { useKanbanStore } from '@/store/kanban-store';
import {
  useKanbanTicketDetailQuery,
  useKanbanStagesQuery,
  useMoveTicketMutation,
  useDeleteTicketMutation,
  useCreateAktivitasMutation,
  useCreateBuktiKunjunganMutation,
  useCreateEvidenceMutation,
  useUpdatePurchaseOrderMutation,
} from '@/hooks/queries/use-kanban-query';
import { getErrorMessage } from '@/lib/axios';
import { normalizeRole } from '@/lib/rbac';
import { formatFullRupiah } from '@/lib/utils';
import { detectFileType } from '../stage-drawer/types';
import { normalizeAudioFile } from '@/lib/file-validation';
import type { StageActivityDrawerProps } from '../stage-activity-drawer';
import {
  resolveActivePurchaseOrder,
  type EditPoSubmitPayload,
} from './detail/edit-po/edit-po-content';
import type { WonNegotiationPayload } from './detail/negotiation/negotiation-content';
import type { DetailTab, NegotiationResult, ProspekDetailViewProps } from './types';

export function useProspekDetail({
  ticketId: propTicketId,
  ticket: propTicket,
  basePath,
}: ProspekDetailViewProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const { addActivity, moveTicketToStage, updateTicket, removeTicket } = useKanbanStore();
  const normalizedRole = normalizeRole(session?.user?.role);
  const isAdminRole = normalizedRole === 'admin';
  const canEditTicket = !isAdminRole;
  const canDeleteTicket = normalizedRole !== 'director' && !isAdminRole;

  const ticketId = propTicketId || propTicket?.id_tiket || '';
  const [isTicketDeleted, setIsTicketDeleted] = React.useState(false);

  React.useEffect(() => {
    router.prefetch(basePath);
  }, [router, basePath]);

  const {
    data: ticketResponse,
    isLoading: isTicketLoading,
    isError,
    refetch,
  } = useKanbanTicketDetailQuery(ticketId, {
    enabled: Boolean(ticketId) && !isTicketDeleted,
    initialData: propTicket ? { success: true, data: propTicket } : undefined,
  });

  const { data: stagesResponse } = useKanbanStagesQuery();

  const stages: KanbanStageColumn[] = React.useMemo(() => {
    const raw = stagesResponse?.data;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw
        .filter((s) => s.is_aktif ?? true)
        .sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0))
        .map((s, idx) => ({
          ...s,
          dotColor:
            s.dotColor ||
            AKTIVITAS_STAGE_CONFIG[s.jenis_tahap]?.dotColor ||
            INITIAL_KANBAN_STAGES[idx % INITIAL_KANBAN_STAGES.length]?.dotColor ||
            '#7C5CFC',
        }));
    }
    return INITIAL_KANBAN_STAGES;
  }, [stagesResponse]);

  const ticket = ticketResponse?.data ?? propTicket;

  const moveTicketMutation = useMoveTicketMutation();
  const deleteTicketMutation = useDeleteTicketMutation();
  const createAktivitasMutation = useCreateAktivitasMutation();
  const createBuktiKunjunganMutation = useCreateBuktiKunjunganMutation();
  const createEvidenceMutation = useCreateEvidenceMutation();
  const updatePoMutation = useUpdatePurchaseOrderMutation(ticketId);

  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState<DetailTab>('info');
  const [activityDrawerOpen, setActivityDrawerOpen] = React.useState(false);
  const [negotiationDrawerOpen, setNegotiationDrawerOpen] = React.useState(false);
  const [editPoDrawerOpen, setEditPoDrawerOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [isSubmittingActivity, setIsSubmittingActivity] = React.useState(false);

  const currentStage = React.useMemo(() => {
    if (!ticket) return stages[0];
    return (
      stages.find((s) => s.id_tahap === ticket.id_tahap) ||
      stages.find((s) => s.jenis_tahap === ticket.id_tahap) ||
      stages[0]
    );
  }, [stages, ticket]);

  const stageLabel = currentStage?.nama_tahap ?? 'Tahap Prospek';
  const canEditPo = Boolean(
    canEditTicket &&
      ticket &&
      ticket.status === 'open' &&
      currentStage?.jenis_tahap === 'po' &&
      resolveActivePurchaseOrder(ticket),
  );

  const handleUpdatePo = async ({
    idPo,
    noPo,
    previousValue,
    newValue,
    catatan,
  }: EditPoSubmitPayload) => {
    if (!ticket) return;
    try {
      await updatePoMutation.mutateAsync({
        id: idPo,
        payload: {
          nilai_po: newValue,
          nilai_revenue: newValue,
        },
      });

      if (catatan) {
        const noteText = `Perubahan nilai PO (${noPo}): ${formatFullRupiah(previousValue)} → ${formatFullRupiah(newValue)}. Catatan: ${catatan}`;
        await createAktivitasMutation
          .mutateAsync({
            id_user: session?.user?.id_user || ticket.id_user,
            id_tiket: ticket.id_tiket,
            tanggal: new Date().toISOString(),
            catatan: noteText,
            jenis_kegiatan: 'po',
          })
          .catch(() => null);
      }

      updateTicket(ticket.id_tiket, {
        nilai_revenue: newValue,
        ...(ticket.purchase_order_list && {
          purchase_order_list: ticket.purchase_order_list.map((po) =>
            po.id_po === idPo
              ? { ...po, nilai_po: newValue, nilai_revenue: newValue }
              : po,
          ),
        }),
      });

      toast.success('Nilai PO Diperbarui', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          `Nilai PO ${noPo} berhasil diperbarui menjadi ${formatFullRupiah(newValue)}.`,
        ),
      });
      setEditPoDrawerOpen(false);
      refetch();
    } catch (err: unknown) {
      toast.danger('Gagal Mengubah Nilai PO', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          getErrorMessage(err) || 'Terjadi kesalahan sistem saat memperbarui nilai PO.',
        ),
      });
    }
  };

  const handleNegotiationResult = async (
    result: NegotiationResult,
    alasanLost?: string | null,
    wonData?: WonNegotiationPayload | null,
  ) => {
    if (!ticket) return;

    const targetStageType = result === 'negosiasi' ? 'follow_up' : 'revenue';
    const targetStageObj =
      stages.find((s) => s.jenis_tahap === targetStageType) ||
      stages.find((s) => s.id_tahap === targetStageType) ||
      stages[stages.length - 1];

    const newStatus =
      result === 'won' ? 'won' : result === 'lost' ? 'lost' : 'open';
    const nextAlasanLost = result === 'lost' ? (alasanLost ?? null) : null;
    const nextHargaFinal = result === 'won' ? (wonData?.hargaFinal ?? null) : null;
    const nextCatatanHargaFinal =
      result === 'won' ? (wonData?.catatanHargaFinal ?? null) : null;

    try {
      await moveTicketMutation.mutateAsync({
        id_tiket: ticket.id_tiket,
        id_tahap: targetStageObj.id_tahap,
        ticketUpdates: {
          status: newStatus,
          tanggal_closing: result !== 'negosiasi' ? new Date().toISOString() : null,
          alasan_lost: nextAlasanLost,
          harga_final: nextHargaFinal,
          catatan_harga_final: nextCatatanHargaFinal,
        },
        catatan:
          result === 'lost' && nextAlasanLost
            ? `Hasil negosiasi: LOST (${nextAlasanLost}) dicatat oleh Sales.`
            : result === 'won' && nextCatatanHargaFinal
              ? `Hasil negosiasi: WON (${nextCatatanHargaFinal}) dicatat oleh Sales.`
              : `Hasil negosiasi: ${result.toUpperCase()} dicatat oleh Sales.`,
      });

      if (result === 'negosiasi') {
        moveTicketToStage(ticket.id_tiket, targetStageObj.id_tahap);
        updateTicket(ticket.id_tiket, {
          status: newStatus,
          alasan_lost: null,
          harga_final: null,
          catatan_harga_final: null,
        });
      } else {
        updateTicket(ticket.id_tiket, {
          status: newStatus,
          id_tahap: targetStageObj.id_tahap,
          alasan_lost: nextAlasanLost,
          harga_final: nextHargaFinal,
          catatan_harga_final: nextCatatanHargaFinal,
        });
      }

      toast.success('Hasil Negosiasi Tersimpan', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          'Status prospek berhasil diperbarui menjadi ',
          React.createElement('strong', null, result),
          '.',
        ),
      });
      refetch();
    } catch (err: unknown) {
      toast.danger('Gagal Memperbarui Negosiasi', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          err instanceof Error ? err.message : 'Terjadi kesalahan sistem.',
        ),
      });
    } finally {
      setNegotiationDrawerOpen(false);
    }
  };

  const handleConfirmActivity: NonNullable<
    StageActivityDrawerProps['onConfirmMove']
  > = async (params) => {
    if (!ticket) return;
    try {
      setIsSubmittingActivity(true);
      const isDocumentActivity =
        params.activity.jenis_kegiatan === 'quotation' ||
        params.activity.jenis_kegiatan === 'po' ||
        params.activity.jenis_kegiatan === 'revenue';
      const { estimasi_nilai: nilaiInput, ...tanpaEstimasi } = params.ticketUpdates ?? {};
      const moveTicketUpdates = isDocumentActivity ? tanpaEstimasi : params.ticketUpdates;

      await moveTicketMutation.mutateAsync({
        id_tiket: params.id_tiket,
        id_tahap: params.toStageId,
        ticketUpdates: moveTicketUpdates,
        catatan: params.activity.catatan,
        tanggal_dokumen: params.activity.tanggal || undefined,
        create_stage_document:
          params.fromStageId === params.toStageId &&
          (params.activity.jenis_kegiatan === 'po' || params.activity.jenis_kegiatan === 'revenue') &&
          Boolean(nilaiInput),
        nilai_dokumen: isDocumentActivity
          ? nilaiInput
          : undefined,
      });

      const userId =
        session?.user?.id_user || params.activity.id_user || 'usr-1';
      const createdRes = await createAktivitasMutation.mutateAsync({
        id_user: userId,
        id_tiket: params.id_tiket,
        tanggal: params.activity.tanggal || new Date().toISOString(),
        catatan:
          params.activity.catatan || `Aktivitas tahap ${params.toStageId}`,
        jenis_kegiatan: params.activity.jenis_kegiatan,
        jadwal_follow_up: params.activity.jadwal_follow_up,
        ...(params.activity.jenis_kegiatan === 'quotation' &&
        nilaiInput !== undefined
          ? { total_nilai: nilaiInput }
          : {}),
      });

      const newAktivitasId = createdRes.data?.id_aktivitas;

      if (newAktivitasId && params.evidenceFile?.rawFile) {
        const targetStageObj = stages.find(
          (s) => s.id_tahap === params.toStageId,
        );
        if (targetStageObj?.jenis_tahap === 'visit') {
          const normalizedFile = normalizeAudioFile(params.evidenceFile.rawFile);
          const formData = new FormData();
          formData.append('id_aktivitas', newAktivitasId);
          formData.append('img_url', normalizedFile);
          if (params.gpsData) {
            formData.append('latitude', String(params.gpsData.latitude));
            formData.append('longitude', String(params.gpsData.longitude));
            formData.append(
              'jarak_klien',
              String(params.gpsData.jarak_klien),
            );
            formData.append(
              'dalam_radius',
              params.gpsData.dalam_radius ? 'true' : 'false',
            );
          }
          await createBuktiKunjunganMutation.mutateAsync(formData);
        } else {
          const normalizedFile = normalizeAudioFile(params.evidenceFile.rawFile);
          const formData = new FormData();
          formData.append('id_aktivitas', newAktivitasId);
          formData.append('file', normalizedFile);
          formData.append(
            'tipe',
            detectFileType(params.evidenceFile.name),
          );
          formData.append('deskripsi', params.evidenceFile.name);
          if (params.activity.catatan) {
            formData.append('catatan', params.activity.catatan);
          }
          await createEvidenceMutation.mutateAsync(formData);
        }
      }

      addActivity(ticket.id_tiket, params.activity);
      if (moveTicketUpdates && Object.keys(moveTicketUpdates).length > 0) {
        updateTicket(ticket.id_tiket, moveTicketUpdates);
      }

      toast.success('Aktivitas Berhasil Disimpan', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          'Catatan aktivitas dan berkas bukti berhasil diperbarui.',
        ),
      });
      refetch();
      setActivityDrawerOpen(false);
    } catch (err: unknown) {
      toast.danger('Gagal Menyimpan Aktivitas', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          err instanceof Error ? err.message : 'Terjadi kesalahan sistem.',
        ),
      });
    } finally {
      setIsSubmittingActivity(false);
    }
  };

  const handleDeleteTicket = async () => {
    if (!ticket) return;
    setIsTicketDeleted(true);
    try {
      await deleteTicketMutation.mutateAsync(ticket.id_tiket);
      removeTicket(ticket.id_tiket);
      toast.success('Tiket Prospek Dihapus', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          'Prospek ',
          React.createElement('strong', null, ticket.judul),
          ' telah dihapus dari sistem.',
        ),
      });
      setIsDeleteOpen(false);
      router.replace(basePath);
    } catch (err) {
      setIsTicketDeleted(false);
      toast.danger('Gagal Menghapus Tiket', {
        description: React.createElement(
          'span',
          { className: 'text-xs sm:text-sm text-secondary-foreground leading-relaxed' },
          getErrorMessage(err) || 'Terjadi kesalahan sistem saat menghapus tiket.',
        ),
      });
    }
  };

  return {
    ticket,
    stages,
    currentStage,
    stageLabel,
    activeTab,
    setActiveTab,
    activityDrawerOpen,
    setActivityDrawerOpen,
    negotiationDrawerOpen,
    setNegotiationDrawerOpen,
    editPoDrawerOpen,
    setEditPoDrawerOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    isDeleteOpen,
    setIsDeleteOpen,
    canEditTicket,
    canDeleteTicket,
    canEditPo,
    isDeletingTicket: deleteTicketMutation.isPending,
    isUpdatingPo: updatePoMutation.isPending,
    isTicketDeleted,
    isSubmittingActivity,
    isTicketLoading,
    isError,
    refetch,
    handleNegotiationResult,
    handleUpdatePo,
    handleConfirmActivity,
    handleDeleteTicket,
  };
}

