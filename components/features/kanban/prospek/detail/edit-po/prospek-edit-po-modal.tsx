'use client';

import * as React from 'react';
import { Modal } from '@heroui/react';
import { guardPopupDismiss } from '@/lib/utils';
import {
  EditPoBodyContent,
  EditPoFooterActions,
  ProspekEditPoDrawerProps,
  useEditPoDrawerState,
} from './edit-po-content';

export function ProspekEditPoModal(props: ProspekEditPoDrawerProps) {
  const state = useEditPoDrawerState(props);

  return (
    <Modal.Backdrop
      isOpen={props.open}
      onOpenChange={guardPopupDismiss(state.handleOpenChange)}
      variant='blur'
    >
      <Modal.Container>
        <Modal.Dialog className='sm:max-w-md max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl p-0'>
          <Modal.CloseTrigger className='text-secondary-foreground' />
          <Modal.Header className='shrink-0 flex flex-col gap-1 px-6 pt-5 pb-3 text-left items-start'>
            <Modal.Heading className='text-sm sm:text-base font-bold text-foreground text-left'>
              Ubah Nilai PO
            </Modal.Heading>
            <p className='text-xs sm:text-sm text-secondary-foreground text-left'>
              Perbarui nominal Purchase Order yang berlaku untuk tiket ini.
            </p>
          </Modal.Header>
          <Modal.Body className='no-scrollbar flex-1 min-h-0 overflow-y-auto px-6 pb-4 pt-1'>
            <EditPoBodyContent ticket={props.ticket} state={state} />
          </Modal.Body>
          <Modal.Footer className='shrink-0 border-t border-border/70 bg-card px-6 py-4'>
            <EditPoFooterActions isSubmitting={props.isSubmitting} state={state} />
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
