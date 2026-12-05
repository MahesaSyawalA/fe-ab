'use client';

import * as React from 'react';
import { FieldError, Label, TextArea, TextField } from '@heroui/react';
import { TriangleExclamation } from '@gravity-ui/icons';
import { StageCurrencyInput } from '@/components/features/kanban/stage-drawer/inputs/stage-currency-input';
import { cn, formatCompactRupiah, toFiniteNumber } from '@/lib/utils';

export const WON_REASON_MAX_LENGTH = 1000;

export function parseCurrencyDigits(value: string | number | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  return Number(String(value).replace(/\D/g, '')) || 0;
}

interface PriceDiffBannerProps {
  estimasiNilai: number | string | null | undefined;
  finalNilai: number | string | null | undefined;
  className?: string;
}

export function PriceDiffBanner({
  estimasiNilai,
  finalNilai,
  className,
}: PriceDiffBannerProps) {
  const est = toFiniteNumber(estimasiNilai);
  const fin = toFiniteNumber(finalNilai);

  if (fin <= 0) return null;

  const diffPct = est > 0 ? Math.round(((fin - est) / est) * 1000) / 10 : null;
  const diffLabel =
    diffPct === null
      ? null
      : diffPct > 0
        ? `+${diffPct.toLocaleString('id-ID')}%`
        : `${diffPct.toLocaleString('id-ID')}%`;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 rounded-lg bg-muted/80 px-3 py-2 text-xs font-semibold text-secondary-foreground',
        className,
      )}
    >
      <span className='truncate'>
        Estimasi {formatCompactRupiah(est)} &rarr; Final {formatCompactRupiah(fin)}
      </span>
      {diffLabel !== null && (
        <span
          className={cn(
            'shrink-0 font-bold tabular-nums',
            diffPct !== null && diffPct < 0
              ? 'text-rose-600 dark:text-rose-400'
              : diffPct !== null && diffPct > 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-secondary-foreground',
          )}
        >
          {diffLabel}
        </span>
      )}
    </div>
  );
}

interface WonPriceFieldsProps {
  estimasiNilai: number | string | null | undefined;
  hargaFinal: string;
  onHargaFinalChange: (value: string) => void;
  /** Tanpa onCatatanHargaFinalChange, textarea catatan disembunyikan (catatan diambil dari field lain). */
  catatanHargaFinal?: string;
  onCatatanHargaFinalChange?: (value: string) => void;
  touched?: boolean;
  onTouchedChange?: (touched: boolean) => void;
}

export function WonPriceFields({
  estimasiNilai,
  hargaFinal,
  onHargaFinalChange,
  catatanHargaFinal = '',
  onCatatanHargaFinalChange,
  touched = false,
  onTouchedChange,
}: WonPriceFieldsProps) {
  const parsedFinal = parseCurrencyDigits(hargaFinal);
  const showHargaError = touched && parsedFinal <= 0;
  const showCatatanError = touched && catatanHargaFinal.trim().length === 0;

  return (
    <div className='flex flex-col gap-2.5'>
      <StageCurrencyInput
        label='Harga Final'
        name='hargaFinal'
        isRequired
        value={hargaFinal}
        onChange={(val) => {
          onHargaFinalChange(val);
          onTouchedChange?.(true);
        }}
        placeholder='45.000.000'
        prefix='RP'
        prefixClassName='text-primary font-bold'
        isInvalid={showHargaError}
        errorMessage={showHargaError ? 'Harga final wajib lebih dari 0.' : undefined}
      />

      {onCatatanHargaFinalChange && (
        <TextField
          isRequired
          isInvalid={showCatatanError}
          value={catatanHargaFinal}
          onChange={(val) => {
            onCatatanHargaFinalChange(val.slice(0, WON_REASON_MAX_LENGTH));
            onTouchedChange?.(true);
          }}
          className='flex w-full flex-col gap-1.5'
        >
          <Label className='sr-only'>Alasan atau catatan harga final</Label>
          <div className='relative w-full'>
            <TextArea
              rows={4}
              required
              placeholder='Contoh: Harga turun setelah negosiasi diskon volume.'
              aria-label='Catatan Harga Final'
              className='w-full min-h-[104px] rounded-xl border border-border bg-card px-3 py-2.5 pb-7 text-xs sm:text-sm text-foreground transition-all placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary aria-invalid:border-destructive aria-invalid:focus:border-destructive aria-invalid:focus:ring-destructive resize-none'
            />
            <span className='pointer-events-none absolute right-3 bottom-2 text-[11px] text-muted-foreground tabular-nums'>
              {catatanHargaFinal.length}/{WON_REASON_MAX_LENGTH} Characters
            </span>
          </div>
          {showCatatanError && (
            <FieldError className='text-xs text-destructive flex items-center gap-1.5'>
              <TriangleExclamation width={14} height={14} className='shrink-0' />
              <span>Catatan harga final wajib diisi.</span>
            </FieldError>
          )}
        </TextField>
      )}

      <PriceDiffBanner estimasiNilai={estimasiNilai} finalNilai={parsedFinal} />
    </div>
  );
}
