import * as React from 'react';
import { usePelangganStore } from '@/store/pelanggan-store';
import { usePelangganListQuery } from '@/hooks/queries/use-pelanggan-query';
import { TiketPrioritas } from '@/types/ticket.types';
import { StageActivityDrawerProps, EvidenceFileState } from '../types';
import { parseLostReason } from '../../shared/lost-reason-fields';
import { parseCurrencyDigits } from '../../shared/won-price-fields';
import { useStageGeolocation } from './use-stage-geolocation';
import { formatFullRupiah } from '@/lib/utils';

type FormArgs = Pick<
  StageActivityDrawerProps,
  'open' | 'mode' | 'ticket' | 'targetStage'
>;

export function useStageActivityForm({
  open,
  mode = 'move',
  ticket,
  targetStage,
}: FormArgs) {
  const pelangganQuery = usePelangganListQuery({ limit: 100 });
  const storePelangganList = usePelangganStore((s) => s.pelangganList);

  const pelangganList = React.useMemo(() => {
    if (pelangganQuery.data?.data && pelangganQuery.data.data.length > 0) {
      return pelangganQuery.data.data;
    }
    return storePelangganList;
  }, [pelangganQuery.data?.data, storePelangganList]);

  const [selectedPelangganId, setSelectedPelangganId] = React.useState('');
  const [judulProspek, setJudulProspek] = React.useState('');

  const [picDitemui, setPicDitemui] = React.useState('');
  const [jabatanPic, setJabatanPic] = React.useState('');
  const [noTelpPic, setNoTelpPic] = React.useState('');
  const [waktuAktivitas, setWaktuAktivitas] = React.useState(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const tanggalAktivitas = waktuAktivitas.slice(0, 10);
  const [prioritas, setPrioritas] = React.useState<TiketPrioritas>('sedang');
  const [catatan, setCatatan] = React.useState('');
  const [catatanTouched, setCatatanTouched] = React.useState(false);

  const [evidenceFile, setEvidenceFile] = React.useState<EvidenceFileState | null>(null);
  const [evidenceError, setEvidenceError] = React.useState(false);

  const currentPelanggan = React.useMemo(() => {
    if (mode === 'create') {
      return pelangganList.find((p) => p.id_pelanggan === selectedPelangganId) || pelangganList[0];
    }
    return (
      pelangganList.find(
        (p) =>
          p.id_pelanggan === ticket?.id_pelanggan ||
          p.nama_outlet.toLowerCase() === (ticket?.nama_outlet || '').toLowerCase(),
      ) || null
    );
  }, [mode, selectedPelangganId, ticket, pelangganList]);

  const kontakList = React.useMemo(() => {
    return currentPelanggan?.kontak_list || [];
  }, [currentPelanggan]);

  const {
    isLocating,
    refreshLocation,
    distanceToClient,
    isWithinRadius,
    koordinatGps,
    statusRadius,
    gpsData,
  } = useStageGeolocation({
    open,
    isVisitStage: targetStage?.jenis_tahap === 'visit',
    currentPelanggan,
  });

  const handlePicSelect = (nama: string, jabatan: string, noTelp?: string) => {
    setPicDitemui(nama);
    setJabatanPic(jabatan);
    if (noTelp) setNoTelpPic(noTelp);
  };

  const [spesifikasiKebutuhan] = React.useState('');

  const [estimasiNilai, setEstimasiNilai] = React.useState('');
  const [targetClosing, setTargetClosing] = React.useState('');
  const [probabilitas, setProbabilitas] = React.useState('75%');
  const [analisisKompetitor, setAnalisisKompetitor] = React.useState('');

  const [mediaKomunikasi, setMediaKomunikasi] = React.useState('WhatsApp');
  const [jadwalFollowUp, setJadwalFollowUp] = React.useState('');

  const [nilaiQuotation, setNilaiQuotation] = React.useState('');
  const [revisiKe, setRevisiKe] = React.useState('1');

  const [nominalPo, setNominalPo] = React.useState('');
  const [nominalPoSumber, setNominalPoSumber] = React.useState('');
  const [targetPengiriman, setTargetPengiriman] = React.useState('');

  const [statusClosing, setStatusClosing] = React.useState<'won' | 'lost'>('won');
  const [realisasiRevenue, setRealisasiRevenue] = React.useState('');
  const [wonReasonTouched, setWonReasonTouched] = React.useState(false);
  const [lostReasonCategory, setLostReasonCategory] = React.useState('');
  const [lostReasonTouched, setLostReasonTouched] = React.useState(false);

  const handleOutletChange = (pelangganId: string) => {
    setSelectedPelangganId(pelangganId);
    const chosen = pelangganList.find((p) => p.id_pelanggan === pelangganId);
    if (chosen) {
      const pic = chosen.kontak_list?.[0];
      if (pic) {
        setPicDitemui(pic.nama);
        setJabatanPic(pic.jabatan);
        setNoTelpPic(pic.no_telp);
      }
    }
  };

  React.useEffect(() => {
    if (!open || !targetStage) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEvidenceError(false);
    setCatatanTouched(false);
    setEvidenceFile(null);


    if (mode === 'create') {
      const defaultPelanggan = pelangganList[0];
      if (defaultPelanggan) {
        setSelectedPelangganId(defaultPelanggan.id_pelanggan);
        const pic = defaultPelanggan.kontak_list?.[0];
        setPicDitemui(pic?.nama || '');
        setJabatanPic(pic?.jabatan || '');
        setNoTelpPic(pic?.no_telp || '');
      }

      setJudulProspek('');
      setPrioritas('sedang');
      setEstimasiNilai('');
      setTargetClosing(new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10));
      setJadwalFollowUp(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
      setCatatan('');

      switch (targetStage.jenis_tahap) {
        case 'quotation':
          setNilaiQuotation('');
          setRevisiKe('1');
          break;
        case 'po':
          setNominalPo('');
          setNominalPoSumber('');
          setTargetPengiriman(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
          break;
        case 'revenue':
          setStatusClosing('won');
          setRealisasiRevenue('');
          setWonReasonTouched(false);
          setLostReasonCategory('');
          setLostReasonTouched(false);
          break;
      }
      return;
    }

    if (!ticket) return;

    setJudulProspek(ticket.judul || '');
    const matchedPelanggan = pelangganList.find(
      (p) =>
        p.id_pelanggan === ticket.id_pelanggan ||
        p.nama_outlet.toLowerCase() === ticket.nama_outlet.toLowerCase(),
    );
    if (matchedPelanggan) {
      setSelectedPelangganId(matchedPelanggan.id_pelanggan);
    }
    setPicDitemui(ticket.nama_pic || '');
    setJabatanPic(ticket.jabatan_pic || '');
    setNoTelpPic(ticket.no_telp_pic || '');
    setPrioritas(ticket.prioritas || 'sedang');
    setEstimasiNilai(ticket.estimasi_nilai ? ticket.estimasi_nilai.toLocaleString('id-ID') : '');
    setTargetClosing(
      typeof ticket.estimasi_closing === 'string'
        ? ticket.estimasi_closing.slice(0, 10)
        : '',
    );
    setJadwalFollowUp(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
    setCatatan('');

    switch (targetStage.jenis_tahap) {
      case 'opportunity':
        setAnalisisKompetitor('');
        break;
      case 'quotation':
        setNilaiQuotation(
          ticket.estimasi_nilai ? ticket.estimasi_nilai.toLocaleString('id-ID') : '',
        );
        setRevisiKe(String((ticket.jumlah_penawaran ?? 0) + 1));
        break;
      case 'po': {
        // Penawaran terbaru dulu: revisi via edit aktivitas tidak ikut mengubah estimasi_nilai.
        const penawaranTerakhir = ticket.penawaran_list?.[0];
        const nilaiPoAwal =
          penawaranTerakhir?.total_nilai ?? ticket.nilai_revenue ?? ticket.estimasi_nilai;
        setNominalPo(nilaiPoAwal ? nilaiPoAwal.toLocaleString('id-ID') : '');
        // Keterangan sumber nilai default, urutannya sama dengan fallback di atas.
        setNominalPoSumber(
          !nilaiPoAwal
            ? ''
            : penawaranTerakhir?.total_nilai != null
              ? `Diambil dari penawaran terakhir ${penawaranTerakhir.no_penawaran} (${formatFullRupiah(penawaranTerakhir.total_nilai)}).`
              : ticket.nilai_revenue != null
                ? `Diambil dari nilai PO sebelumnya (${formatFullRupiah(ticket.nilai_revenue)}).`
                : `Diambil dari estimasi nilai tiket (${formatFullRupiah(nilaiPoAwal)}).`,
        );
        setTargetPengiriman(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
        break;
      }
      case 'revenue': {
        const parsedLost = parseLostReason(ticket.alasan_lost);
        setStatusClosing(ticket.status === 'lost' ? 'lost' : 'won');
        const nilaiAwal = ticket.harga_final ?? ticket.nilai_revenue ?? ticket.estimasi_nilai;
        setRealisasiRevenue(nilaiAwal ? nilaiAwal.toLocaleString('id-ID') : '');
        setWonReasonTouched(false);
        setLostReasonCategory(parsedLost.category || '');
        setLostReasonTouched(false);
        break;
      }
    }
  }, [open, mode, ticket, targetStage, pelangganList]);

  const catatanTrimmed = catatan.trim();
  const isCatatanValid = catatanTrimmed.length >= 5;
  const catatanError =
    catatanTouched && !isCatatanValid
      ? catatanTrimmed.length === 0
        ? 'Catatan wajib diisi'
        : 'Catatan minimal 5 karakter'
      : undefined;

  const validateForm = React.useCallback(() => {
    const hasEvidence = Boolean(evidenceFile);
    setEvidenceError(!hasEvidence);
    setCatatanTouched(true);
    const isLostRevenue =
      targetStage?.jenis_tahap === 'revenue' && statusClosing === 'lost';
    const isWonRevenue =
      targetStage?.jenis_tahap === 'revenue' && statusClosing === 'won';
    if (isLostRevenue) {
      setLostReasonTouched(true);
    }
    if (isWonRevenue) {
      setWonReasonTouched(true);
    }
    const isLostValid =
      !isLostRevenue ||
      Boolean(lostReasonCategory);
    const isWonValid =
      !isWonRevenue ||
      parseCurrencyDigits(realisasiRevenue) > 0;
    return hasEvidence && catatan.trim().length >= 5 && isLostValid && isWonValid;
  }, [
    evidenceFile,
    catatan,
    targetStage?.jenis_tahap,
    statusClosing,
    lostReasonCategory,
    realisasiRevenue,
  ]);

  return {
    pelangganList,
    kontakList,
    handlePicSelect,
    handleOutletChange,
    selectedPelangganId,
    judulProspek,
    setJudulProspek,
    picDitemui,
    jabatanPic,
    noTelpPic,
    waktuAktivitas,
    setWaktuAktivitas,
    tanggalAktivitas,
    prioritas,
    setPrioritas,
    catatan,
    setCatatan,
    catatanTouched,
    setCatatanTouched,
    catatanError,
    validateForm,
    evidenceFile,
    setEvidenceFile,
    evidenceError,
    setEvidenceError,
    koordinatGps,
    statusRadius,
    isLocating,
    isWithinRadius,
    distanceToClient,
    refreshLocation,
    gpsData,
    spesifikasiKebutuhan,
    estimasiNilai,
    setEstimasiNilai,
    targetClosing,
    setTargetClosing,
    probabilitas,
    setProbabilitas,
    analisisKompetitor,
    setAnalisisKompetitor,
    mediaKomunikasi,
    setMediaKomunikasi,
    jadwalFollowUp,
    setJadwalFollowUp,
    nilaiQuotation,
    setNilaiQuotation,
    revisiKe,
    setRevisiKe,
    nominalPo,
    setNominalPo,
    nominalPoSumber,
    targetPengiriman,
    setTargetPengiriman,
    statusClosing,
    setStatusClosing,
    realisasiRevenue,
    setRealisasiRevenue,
    wonReasonTouched,
    setWonReasonTouched,
    lostReasonCategory,
    setLostReasonCategory,
    lostReasonTouched,
    setLostReasonTouched,
  };
}

export type StageActivityForm = ReturnType<typeof useStageActivityForm>;
