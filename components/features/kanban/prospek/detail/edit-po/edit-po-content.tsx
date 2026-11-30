'use client';

import * as React from 'react';
import { Label, TextArea, TextField, FieldError } from '@heroui/react';
import { TriangleExclamation } from '@gravity-ui/icons';
import { Button } from '@/components/ui/button';
import { StageCurrencyInput } from '@/components/features/kanban/stage-drawer/inputs/stage-currency-input';
import { parseCurrencyDigits } from '@/components/features/kanban/shared/won-price-fields';
import { cn, formatFullRupiah, formatNumberInput, toFiniteNumber } from '@/lib/utils';
import type { TiketWithDetails } from '@/types/ticket.types';
import { TicketMiniSummary } from '../negotiation/negotiation-content';

export const EDIT_PO_NOTE_MAX_LENGTH = 1000;

export interface EditPoSubmitPayload {
  idPo: string;
  noPo: string;
  previousValue: number;
  newValue: number;
  catatan: string;
}

export interface ProspekEditPoDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: TiketWithDetails;
  isSubmitting?: boolean;
  onSubmit: (payload: EditPoSubmitPayload) => void | Promise<void>;
}

export function resolveActivePurchaseOrder(ticket: TiketWithDetails): {
  id_po: string;
  no_po: string;
  nilai_po: number;
} | null {
  const fromList = ticket.purchase_order_list?.[0];
  if (fromList?.id_po) {
    return {
      id_po: fromList.id_po,
      no_po: fromList.no_po,
      nilai_po: toFiniteNumber(fromList.nilai_po),
    };
  }

  const fromActivity = ticket.aktivitas_list?.find((act) => act.purchase_order?.id_po)
    ?.purchase_order;
  if (fromActivity?.id_po) {
    return {
      id_po: fromActivity.id_po,
      no_po: fromActivity.no_po,
      nilai_po: toFiniteNumber(fromActivity.nilai_po),
    };
  }

  return null;
}

export function useEditPoDrawerState({
  open,
  onOpenChange,
  ticket,
  isSubmitting = false,
  onSubmit,
}: ProspekEditPoDrawerProps) {
  const activePo = React.useMemo(() => resolveActivePurchaseOrder(ticket), [ticket]);
  const currentPoValue = activePo
    ? activePo.nilai_po
    : toFiniteNumber(ticket.nilai_revenue ?? ticket.estimasi_nilai);

  const [prevOpen, setPrevOpen] = React.useState(open);
  const [nilaiPoBaru, setNilaiPoBaru] = React.useState(() =>
    currentPoValue ? formatNumberInput(currentPoValue) : '',
  );
  const [catatan, setCatatan] = React.useState('');
  const [touched, setTouched] = React.useState(false);

  const resetForm = React.useCallback(() => {
    setNilaiPoBaru(currentPoValue ? formatNumberInput(currentPoValue) : '');
    setCatatan('');
    setTouched(false);
  }, [currentPoValue]);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      resetForm();
    }
  }

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        resetForm();
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange, resetForm],
  );

  const handleClose = React.useCallback(() => {
    if (isSubmitting) return;
    handleOpenChange(false);
  }, [isSubmitting, handleOpenChange]);

  const parsedNewValue = parseCurrencyDigits(nilaiPoBaru);
  const isFormValid = Boolean(activePo?.id_po) && parsedNewValue > 0;

  const handleSubmit = async () => {
    setTouched(true);
    if (!activePo?.id_po || parsedNewValue <= 0) return;
    await onSubmit({
      idPo: activePo.id_po,
      noPo: activePo.no_po,
      previousValue: currentPoValue,
      newValue: parsedNewValue,
      catatan: catatan.trim(),
    });
  };

  return {
    activePo,
    currentPoValue,
    nilaiPoBaru,
    setNilaiPoBaru,
    catatan,
    setCatatan,
    touched,
    setTouched,
    parsedNewValue,
    isFormValid,
    handleOpenChange,
    handleClose,
    handleSubmit,
  };
}

export function EditPoBodyContent({
  ticket,
  state,
}: {
  ticket: TiketWithDetails;
  state: ReturnType<typeof useEditPoDrawerState>;
}) {
  const showAmountError = state.touched && state.parsedNewValue <= 0;
  const baseVal = state.currentPoValue;
  const diffPct =
    baseVal > 0 && state.parsedNewValue > 0
      ? Math.round(((state.parsedNewValue - baseVal) / baseVal) * 1000) / 10
      : null;
  const diffLabel =
    diffPct === null
      ? '-'
      : diffPct > 0
        ? `+${diffPct.toLocaleString('id-ID')}%`
        : `${diffPct.toLocaleString('id-ID')}%`;

  return (
    <div className='flex flex-col gap-3.5'>
      <TicketMiniSummary ticket={ticket} />

      <StageCurrencyInput
        label='Nilai PO Baru'
        name='nilaiPoBaru'
        isRequired
        value={state.nilaiPoBaru}
        onChange={(val) => {
          state.setNilaiPoBaru(val);
          state.setTouched(true);
        }}
        placeholder='45.000.000'
        prefix='RP'
        prefixClassName='text-primary font-bold'
        isInvalid={showAmountError}
        errorMessage={showAmountError ? 'Nilai PO baru wajib lebih dari 0.' : undefined}
      />

      <div className='flex flex-col gap-1.5 rounded-xl bg-muted/80 px-3.5 py-2.5 text-xs'>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-secondary-foreground'>Nilai PO saat ini</span>
          <strong className='font-bold text-foreground tabular-nums'>
            {formatFullRupiah(baseVal)}
          </strong>
        </div>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-secondary-foreground'>Selisih</span>
          <span
            className={cn(
              'font-bold tabular-nums',
              diffPct !== null && diffPct < 0
                ? 'text-rose-600 dark:text-rose-400'
                : diffPct !== null && diffPct > 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-secondary-foreground',
            )}
          >
            {diffLabel}
          </span>
        </div>
      </div>

      <TextField
        value={state.catatan}
        onChange={(val) => state.setCatatan(val.slice(0, EDIT_PO_NOTE_MAX_LENGTH))}
        className='flex w-full flex-col gap-1.5'
      >
        <Label className='text-sm font-medium text-foreground'>
          Catatan Perubahan{' '}
          <span className='font-normal text-muted-foreground'>(opsional)</span>
        </Label>
        <TextArea
          rows={4}
          placeholder='Contoh: Harga turun setelah negosiasi diskon volume.'
          aria-label='Catatan Perubahan PO'
          className='w-full min-h-[104px] rounded-xl border border-border bg-card px-3 py-2.5 text-xs sm:text-sm text-foreground transition-all placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none'
        />
      </TextField>

      {!state.activePo?.id_po && (
        <FieldError className='text-xs text-destructive flex items-center gap-1.5'>
          <TriangleExclamation width={14} height={14} className='shrink-0' />
          <span>Data Purchase Order tidak ditemukan untuk tiket ini.</span>
        </FieldError>
      )}
    </div>
  );
}

export function EditPoFooterActions({
  isSubmitting = false,
  state,
}: {
  isSubmitting?: boolean;
  state: ReturnType<typeof useEditPoDrawerState>;
}) {
  return (
    <div className='grid grid-cols-2 gap-3 w-full sm:flex sm:justify-end sm:items-center sm:gap-2.5'>
      <Button
        type='button'
        variant='outline'
        disabled={isSubmitting}
        onClick={state.handleClose}
        className='h-10 sm:h-9 w-full sm:w-28 rounded-md text-xs text-foreground font-semibold cursor-pointer border-border bg-card shadow-none hover:bg-muted/50'
      >
        Batal
      </Button>
      <Button
        type='button'
        disabled={isSubmitting || !state.activePo?.id_po}
        onClick={state.handleSubmit}
        className='h-10 sm:h-9 w-full sm:w-auto sm:min-w-[130px] sm:px-5 rounded-md text-xs font-semibold text-white shadow-sm bg-primary-default hover:bg-primary-hover active:bg-primary data-[pressed=true]:bg-primary transition-all cursor-pointer disabled:opacity-50'
      >
        {isSubmitting ? 'Menyimpan...' : 'Lanjutkan'}
      </Button>
    </div>
  );
}
