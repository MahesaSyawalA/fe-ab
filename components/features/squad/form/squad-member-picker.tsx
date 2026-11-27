'use client';

import { Check, X } from 'lucide-react';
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
import { cn, guardPopupDismiss } from '@/lib/utils';
import type { SquadMember } from '@/types/squad.types';

interface SquadMemberPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidates: SquadMember[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

function SquadMemberPickerBody({
  candidates,
  selectedIds,
  onToggle,
  onDone,
}: Pick<SquadMemberPickerProps, 'candidates' | 'selectedIds' | 'onToggle'> & {
  onDone: () => void;
}) {
  return (
    <div className='flex flex-col gap-3'>
      <ul className='flex max-h-72 flex-col gap-1.5 overflow-y-auto'>
        {candidates.length === 0 && (
          <li className='py-6 text-center text-xs text-muted-foreground'>
            Belum ada sales tersedia.
          </li>
        )}
        {candidates.map((user) => {
          const selected = selectedIds.includes(user.id_user);

          return (
            <li key={user.id_user}>
              <button
                type='button'
                aria-pressed={selected}
                onClick={() => onToggle(user.id_user)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition-colors',
                  selected
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-card hover:bg-muted/60',
                )}
              >
                <span
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                    selected
                      ? 'border-primary bg-primary text-white'
                      : 'border-muted-foreground/40 bg-transparent',
                  )}
                >
                  {selected && <Check className='size-3.5 stroke-3' />}
                </span>
                <span className='flex min-w-0 flex-1 flex-col'>
                  <span className='truncate text-xs font-semibold text-foreground'>
                    {user.nama}
                  </span>
                  <span className='truncate text-[11px] text-secondary-foreground'>
                    {user.email}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 text-[11px] font-semibold',
                    selected ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {selected ? 'Terpilih' : 'Pilih'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className='grid grid-cols-2 gap-3 w-full pt-1 sm:flex sm:w-full sm:justify-end sm:items-center sm:gap-2.5'>
        <Button
          type='button'
          variant='outline'
          onClick={onDone}
          className='h-10 sm:h-9 w-full sm:w-28 rounded-md text-foreground text-xs font-semibold cursor-pointer border-border bg-card shadow-none hover:bg-muted/50'
        >
          Batal
        </Button>
        <Button
          type='button'
          onClick={onDone}
          className='h-10 sm:h-9 w-full sm:w-auto sm:min-w-[130px] sm:px-5 rounded-md text-xs font-semibold text-white shadow-sm bg-primary-default hover:bg-primary-hover active:bg-primary data-[pressed=true]:bg-primary transition-all cursor-pointer'
        >
          Selesai ({selectedIds.length} dipilih)
        </Button>
      </div>
    </div>
  );
}

export function SquadMemberPicker({
  open,
  onOpenChange,
  candidates,
  selectedIds,
  onToggle,
}: SquadMemberPickerProps) {
  const isMobile = useIsMobile();
  const title = 'Tambahkan Member';
  const description = 'Ketuk sales untuk memilih, ketuk lagi untuk membatalkan.';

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
            <SquadMemberPickerBody
              candidates={candidates}
              selectedIds={selectedIds}
              onToggle={onToggle}
              onDone={() => onOpenChange(false)}
            />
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
            <SquadMemberPickerBody
              candidates={candidates}
              selectedIds={selectedIds}
              onToggle={onToggle}
              onDone={() => onOpenChange(false)}
            />
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
