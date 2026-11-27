'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Modal } from '@heroui/react';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { guardPopupDismiss } from '@/lib/utils';
import { TambahKolomForm } from './tambah-kolom-form';

interface TambahKolomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TambahKolomDialog({ open, onOpenChange }: TambahKolomDialogProps) {
  const isMobile = useIsMobile();
  const title = 'Tambah Kolom Board Baru';
  const description = 'Atur nama kolom dan tipe tahap kanban sesuai alur CRM';

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={guardPopupDismiss(onOpenChange)} showSwipeHandle>
        <DrawerContent className='fixed inset-x-0 bottom-0 mx-auto w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-[28px] bg-card border-t border-border shadow-2xl overflow-hidden'>
          <DrawerHeader className='shrink-0 flex flex-row items-start justify-between px-5 pt-2 pb-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left border-b border-border/60 bg-card'>
            <div className='flex flex-col gap-0.5 text-left items-start justify-start w-full'>
              <DrawerTitle className='text-base font-bold text-foreground text-left'>
                {title}
              </DrawerTitle>
              <DrawerDescription className='text-xs text-secondary-foreground text-left'>
                {description}
              </DrawerDescription>
            </div>
            <DrawerClose
              render={
                <Button
                  type='button'
                  variant='ghost'
                  size='icon-sm'
                  className='size-8 rounded-full text-muted-foreground hover:bg-muted cursor-pointer shrink-0'
                />
              }
            >
              <X className='size-4' />
            </DrawerClose>
          </DrawerHeader>
          <div className='no-scrollbar flex-1 min-h-0 overflow-y-auto px-5 py-4 pb-6'>
            <TambahKolomForm onClose={() => onOpenChange(false)} />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={guardPopupDismiss(onOpenChange)}
      variant='blur'
    >
      <Modal.Container>
        <Modal.Dialog className='w-full max-w-md flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl p-0'>
          <Modal.CloseTrigger className='text-secondary-foreground' />
          <Modal.Header className='shrink-0 flex flex-col gap-0.5 px-6 pt-5 pb-3 border-b border-border/70 text-left items-start'>
            <Modal.Heading className='text-base font-bold text-foreground text-left'>
              {title}
            </Modal.Heading>
            <p className='text-xs sm:text-sm text-secondary-foreground text-left'>
              {description}
            </p>
          </Modal.Header>
          <Modal.Body className='no-scrollbar max-h-[75dvh] overflow-y-auto px-6 py-4'>
            <TambahKolomForm onClose={() => onOpenChange(false)} />
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
