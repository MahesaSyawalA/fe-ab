'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { guardPopupDismiss } from '@/lib/utils';
import {
  EditPoBodyContent,
  EditPoFooterActions,
  ProspekEditPoDrawerProps,
  useEditPoDrawerState,
} from './edit-po-content';

export function ProspekEditPoSheet(props: ProspekEditPoDrawerProps) {
  const state = useEditPoDrawerState(props);

  return (
    <Drawer
      open={props.open}
      onOpenChange={guardPopupDismiss(state.handleOpenChange)}
      showSwipeHandle
    >
      <DrawerContent className='fixed inset-x-0 bottom-0 mx-auto w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-[28px] bg-card border-t border-border shadow-2xl overflow-hidden'>
        <DrawerHeader className='shrink-0 px-5 pt-2 pb-3 text-left bg-card'>
          <div className='flex items-start justify-between gap-3'>
            <div className='flex flex-col gap-1'>
              <DrawerTitle className='text-sm sm:text-base font-bold text-foreground text-left'>
                Ubah Nilai PO
              </DrawerTitle>
              <DrawerDescription className='text-xs sm:text-sm text-secondary-foreground'>
                Perbarui nominal Purchase Order yang berlaku untuk tiket ini.
              </DrawerDescription>
            </div>
            <button
              type='button'
              onClick={state.handleClose}
              aria-label='Tutup'
              className='flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary/70 text-secondary-foreground hover:bg-secondary cursor-pointer'
            >
              <X className='size-4' />
            </button>
          </div>
        </DrawerHeader>
        <div className='no-scrollbar flex-1 min-h-0 overflow-y-auto px-5 pb-4'>
          <EditPoBodyContent ticket={props.ticket} state={state} />
        </div>
        <div className='shrink-0 border-t border-border/70 bg-card px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]'>
          <EditPoFooterActions isSubmitting={props.isSubmitting} state={state} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
