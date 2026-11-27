import * as React from 'react';
import { Users, X } from 'lucide-react';
import { Modal } from '@heroui/react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { getUserInitials } from '@/lib/auth-helpers';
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

function parseCompactRupiah(label?: string): number {
  if (!label) return 0;
  const normalized = label.replace(/rp/gi, '').trim().replace(',', '.');
  const num = parseFloat(normalized.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num)) return 0;
  if (/m/i.test(normalized)) return num * 1_000_000_000;
  if (/jt/i.test(normalized)) return num * 1_000_000;
  if (/rb/i.test(normalized)) return num * 1_000;
  return num;
}

function getRankCircleClass(index: number): string {
  if (index === 0) return 'bg-kanban-green text-white shadow-xs';
  if (index === 1) return 'bg-kanban-pink text-white shadow-xs';
  if (index === 2) return 'bg-kanban-orange text-white shadow-xs';
  return 'bg-muted text-muted-foreground';
}

function getClosingBadgeClass(rate: number): string {
  if (rate >= 50) {
    return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
  }
  if (rate > 0) {
    return 'border-primary/25 bg-primary/8 text-primary';
  }
  return 'border-border bg-muted/60 text-muted-foreground';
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
  const { totalRevenueWeight, totalEstimasiWeight } = React.useMemo(() => {
    let rev = 0;
    let est = 0;
    for (const m of members) {
      rev += parseCompactRupiah(m.revenueLabel);
      est += parseCompactRupiah(m.valueLabel);
    }
    return { totalRevenueWeight: rev, totalEstimasiWeight: est };
  }, [members]);

  return (
    <div className='flex flex-col gap-3.5 text-foreground'>
      <div className='grid grid-cols-3 gap-2 sm:gap-3'>
        <div className='flex flex-col gap-0.5 rounded-2xl border border-border/80 bg-secondary/40 p-3 sm:px-4 sm:py-3'>
          <span className='text-[10px] sm:text-xs font-medium text-secondary-foreground truncate'>
            Total Tiket
          </span>
          <span className='text-sm sm:text-lg font-bold tabular-nums text-foreground truncate'>
            {totalTickets}
          </span>
        </div>

        <div className='flex flex-col gap-0.5 rounded-2xl border border-border/80 bg-secondary/40 p-3 sm:px-4 sm:py-3'>
          <span className='text-[10px] sm:text-xs font-medium text-secondary-foreground truncate'>
            Estimasi
          </span>
          <span className='text-sm sm:text-lg font-bold tabular-nums text-accent truncate'>
            {totalEstimasiLabel}
          </span>
        </div>

        <div className='flex flex-col gap-0.5 rounded-2xl border border-emerald-200/80 bg-[#E6FAF0] p-3 sm:px-4 sm:py-3 dark:border-emerald-900/50 dark:bg-emerald-950/40'>
          <span className='text-[10px] sm:text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80 truncate'>
            Revenue
          </span>
          <span className='text-sm sm:text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400 truncate'>
            {totalRevenueLabel}
          </span>
        </div>
      </div>

      {members.length === 0 ? (
        <div className='flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-10 text-center'>
          <Users className='size-7 text-muted-foreground/60' />
          <p className='text-xs sm:text-sm font-medium text-secondary-foreground'>
            Belum ada kontribusi sales pada filter ini.
          </p>
        </div>
      ) : (
        <ul className='no-scrollbar flex max-h-[46dvh] flex-col gap-2.5 overflow-y-auto pb-1 pr-0.5'>
          {members.map((m, idx) => {
            const revVal = parseCompactRupiah(m.revenueLabel);
            const estVal = parseCompactRupiah(m.valueLabel);
            const sharePercent =
              totalRevenueWeight > 0
                ? Math.round((revVal / totalRevenueWeight) * 100)
                : totalEstimasiWeight > 0
                  ? Math.round((estVal / totalEstimasiWeight) * 100)
                  : 0;
            const hasRevenue = revVal > 0;
            const isTopOne = idx === 0;

            return (
              <li
                key={m.id}
                className={cn(
                  'flex flex-col gap-2.5 rounded-2xl border p-3.5 sm:px-4 sm:py-3 shadow-2xs transition-colors',
                  isTopOne
                    ? 'border-kanban-green/45 bg-kanban-green/5'
                    : 'border-border/80 bg-card hover:border-primary/30 hover:bg-secondary/20',
                )}
              >
                <div className='flex items-center justify-between gap-2.5'>
                  <div className='flex min-w-0 items-center gap-2.5 sm:gap-3'>
                    <span
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums',
                        getRankCircleClass(idx),
                      )}
                    >
                      {idx + 1}
                    </span>

                    <Avatar className='size-9 shrink-0 rounded-xl after:hidden'>
                      <AvatarFallback className='rounded-xl bg-primary/10 text-xs font-bold text-primary'>
                        {getUserInitials(m.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className='flex min-w-0 flex-col'>
                      <span className='truncate text-xs sm:text-sm font-bold text-foreground'>
                        {m.name}
                      </span>
                      <span className='text-[11px] text-secondary-foreground'>
                        {m.ticketCount} tiket
                      </span>
                    </div>
                  </div>

                  <div className='flex shrink-0 items-center gap-3 sm:gap-5'>
                    <span
                      className={cn(
                        'inline-flex h-6 items-center rounded-full border px-2.5 text-[10px] sm:text-[11px] font-semibold tabular-nums',
                        getClosingBadgeClass(m.closingRate),
                      )}
                    >
                      {m.closingRate}% closing
                    </span>

                    <div className='hidden sm:flex items-center gap-5 text-right'>
                      <div className='flex w-20 flex-col'>
                        <span className='text-[10px] font-medium uppercase tracking-wider text-muted-foreground'>
                          Estimasi
                        </span>
                        <span className='text-xs sm:text-sm font-bold tabular-nums text-foreground'>
                          {m.valueLabel}
                        </span>
                      </div>
                      <div className='flex w-20 flex-col'>
                        <span className='text-[10px] font-medium uppercase tracking-wider text-muted-foreground'>
                          Revenue
                        </span>
                        <span
                          className={cn(
                            'text-xs sm:text-sm font-bold tabular-nums',
                            hasRevenue
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-muted-foreground',
                          )}
                        >
                          {m.revenueLabel ?? 'Rp0'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-3 pt-0.5 sm:hidden'>
                  <div className='flex flex-col'>
                    <span className='text-[10px] font-medium uppercase tracking-wider text-muted-foreground'>
                      Estimasi
                    </span>
                    <span className='text-xs font-bold tabular-nums text-foreground truncate'>
                      {m.valueLabel}
                    </span>
                  </div>
                  <div className='flex flex-col'>
                    <span className='text-[10px] font-medium uppercase tracking-wider text-muted-foreground'>
                      Revenue
                    </span>
                    <span
                      className={cn(
                        'text-xs font-bold tabular-nums truncate',
                        hasRevenue
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-muted-foreground',
                      )}
                    >
                      {m.revenueLabel ?? 'Rp0'}
                    </span>
                  </div>
                </div>

                <div className='flex items-center gap-2.5'>
                  <div className='h-1.5 flex-1 overflow-hidden rounded-full bg-muted'>
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-300',
                        hasRevenue ? 'bg-emerald-500' : 'bg-primary/60',
                      )}
                      style={{ width: `${Math.max(sharePercent, sharePercent > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                  <span className='w-8 shrink-0 text-right text-[10px] sm:text-[11px] font-semibold tabular-nums text-secondary-foreground'>
                    {sharePercent}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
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
              <DrawerDescription className='text-xs sm:text-sm text-secondary-foreground text-left'>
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
          <div className='no-scrollbar flex-1 min-h-0 overflow-y-auto px-4 pt-3.5 pb-6'>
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
