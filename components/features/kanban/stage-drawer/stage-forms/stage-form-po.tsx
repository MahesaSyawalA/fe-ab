'use client';

import * as React from 'react';
import { StageCurrencyInput, StageDatePicker } from '../inputs';

export interface StageFormPoProps {
  nominalPo: string;
  onNominalPoChange: (val: string) => void;
  /** Keterangan asal nilai default, mis. dari penawaran terakhir. */
  nominalPoSumber?: string;
  targetPengiriman: string;
  onTargetPengirimanChange: (val: string) => void;
}

export function StageFormPo({
  nominalPo,
  onNominalPoChange,
  nominalPoSumber,
  targetPengiriman,
  onTargetPengirimanChange,
}: StageFormPoProps) {
  return (
    <div className='flex flex-col gap-3'>
      <StageCurrencyInput
        label='Total Nilai Purchase Order'
        name='nominalPo'
        isRequired
        value={nominalPo}
        onChange={onNominalPoChange}
        placeholder='45.000.000'
        prefix='RP'
        prefixClassName='text-primary font-bold'
      />
      {nominalPoSumber && (
        <p className='-mt-1.5 text-[11px] text-muted-foreground'>{nominalPoSumber}</p>
      )}

      <StageDatePicker
        label='Target Tanggal Pengiriman'
        name='targetPengiriman'
        isRequired
        value={targetPengiriman}
        onChange={onTargetPengirimanChange}
      />
    </div>
  );
}
