'use client';

import * as React from 'react';
import { StageCurrencyInput, StageDatePicker } from '../inputs';

export interface StageFormPoProps {
  nominalPo: string;
  onNominalPoChange: (val: string) => void;
  targetPengiriman: string;
  onTargetPengirimanChange: (val: string) => void;
}

export function StageFormPo({
  nominalPo,
  onNominalPoChange,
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
