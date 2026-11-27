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
import { cn, guardPopupDismiss } from '@/lib/utils';
import { TeamContributionItem } from '@/types/ticket.types';

interface TeamDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  squadLabel?: string;
  members: TeamContributionItem[];
  totalTickets: number;
  totalEstimasiLabel: string;
  totalRevenueLabel: string;
}

const ROW =
  'grid grid-cols-4 sm:grid-cols-[minmax(0,1fr)_3rem_4rem_6rem_6rem] gap-x-2 gap-y-1 py-2.5 text-xs sm:text-sm';
const NAME = 'col-span-4 sm:col-span-1 truncate font-semibold text-foreground';
const REVENUE = 'font-bold text-emerald-700 dark:text-emerald-400';

function Cell({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn('sm:text-right', className)}>
      <span className='block sm:sr-only text-[11px] font-normal text-muted-foreground'>
        {label}
      </span>
      {children}
    </span>
  );
}

function TeamDetailBody({
  members,
  totalTickets,
  totalEstimasiLabel,
  totalRevenueLabel,
}: Pick<
  TeamDetailModalProps,
  'members' | 'totalTickets' | 'totalEstimasiLabel' | 'totalRevenueLabel'
>) {
  return (
    <div className='text-foreground'>
      <div
        aria-hidden
        className={cn(ROW, 'hidden sm:grid border-b border-border font-medium text-secondary-foreground')}
      >
        <span>Nama</span>
        <span className='text-right'>Tiket</span>
        <span className='text-right'>Closing</span>
        <span className='text-right'>Estimasi</span>
        <span className='text-right'>Revenue</span>
      </div>
      <ul className='max-h-[55dvh] overflow-y-auto divide-y divide-border/60'>
        {members.map((m) => (
          <li key={m.id} className={ROW}>
            <span className={NAME}>{m.name}</span>
            <Cell label='Tiket'>{m.ticketCount}</Cell>
            <Cell label='Closing'>{m.closingRate}%</Cell>
            <Cell label='Estimasi'>{m.valueLabel}</Cell>
            <Cell label='Revenue' className={REVENUE}>
              {m.revenueLabel ?? 'Rp0'}
            </Cell>
          </li>
        ))}
      </ul>
      <div className={cn(ROW, 'border-t border-border font-bold')}>
        <span className={NAME}>Total</span>
        <Cell label='Tiket'>{totalTickets}</Cell>
        <span />
        <Cell label='Estimasi'>{totalEstimasiLabel}</Cell>
        <Cell label='Revenue' className={REVENUE}>
          {totalRevenueLabel}
        </Cell>
      </div>
    </div>
  );
}

export function TeamDetailModal({
  open,
  onOpenChange,
  squadLabel,
  members,
  totalTickets,
  totalEstimasiLabel,
  totalRevenueLabel,
}: TeamDetailModalProps) {
  const isMobile = useIsMobile();
  const description = `${squadLabel ? `${squadLabel} · ` : ''}mengikuti filter kanban`;

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={guardPopupDismiss(onOpenChange)} showSwipeHandle>
        <DrawerContent className='fixed inset-x-0 bottom-0 mx-auto w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-[28px] bg-card border-t border-border shadow-2xl overflow-hidden'>
          <DrawerHeader className='shrink-0 flex flex-row items-start justify-between px-5 pt-2 pb-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left border-b border-border/60 bg-card'>
            <div className='flex flex-col gap-0.5 text-left items-start justify-start w-full'>
              <DrawerTitle className='text-base font-bold text-foreground text-left'>
                Rincian Kontribusi Tim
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
            <TeamDetailBody
              members={members}
              totalTickets={totalTickets}
              totalEstimasiLabel={totalEstimasiLabel}
              totalRevenueLabel={totalRevenueLabel}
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
        <Modal.Dialog className='w-full max-w-2xl flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl p-0'>
          <Modal.CloseTrigger className='text-secondary-foreground' />
          <Modal.Header className='shrink-0 flex flex-col gap-0.5 px-6 pt-5 pb-3 border-b border-border/70 text-left items-start'>
            <Modal.Heading className='text-base font-bold text-foreground text-left'>
              Rincian Kontribusi Tim
            </Modal.Heading>
            <p className='text-xs sm:text-sm text-secondary-foreground text-left'>
              {description}
            </p>
          </Modal.Header>
          <Modal.Body className='no-scrollbar max-h-[75dvh] overflow-y-auto px-6 py-4'>
            <TeamDetailBody
              members={members}
              totalTickets={totalTickets}
              totalEstimasiLabel={totalEstimasiLabel}
              totalRevenueLabel={totalRevenueLabel}
            />
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
