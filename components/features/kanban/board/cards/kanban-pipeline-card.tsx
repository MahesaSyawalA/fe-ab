import * as React from 'react';
import { Info } from 'lucide-react';
import { Tooltip } from '@heroui/react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { TeamContributionItem } from '@/types/ticket.types';
import { TeamDetailModal } from './team-detail-modal';

interface KanbanPipelineCardProps {
  totalPipelineLabel: string;
  totalRevenueLabel: string;
  activeTicketsCount: number;
  targetPercentage?: number;
  showTeamContributions?: boolean;
  teamContributions?: TeamContributionItem[];
  squadLabel?: string;
  isLoading?: boolean;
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

function PipelineInfoTooltip({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <Tooltip delay={150}>
      <Tooltip.Trigger
        tabIndex={0}
        aria-label={label}
        className='inline-flex size-5 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50'
      >
        <Info className='size-3.5' />
      </Tooltip.Trigger>
      <Tooltip.Content className='w-72 sm:w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs leading-relaxed text-popover-foreground shadow-lg whitespace-normal break-normal [word-break:normal]'>
        <p className='font-semibold text-foreground break-normal [word-break:normal]'>
          {title}
        </p>
        <p className='mt-0.5 text-secondary-foreground break-normal [word-break:normal]'>
          {description}
        </p>
      </Tooltip.Content>
    </Tooltip>
  );
}

export function KanbanPipelineCard({
  totalPipelineLabel,
  totalRevenueLabel,
  activeTicketsCount,
  targetPercentage = 62,
  showTeamContributions = false,
  teamContributions = [],
  squadLabel,
  isLoading = false,
}: KanbanPipelineCardProps) {
  const [detailOpen, setDetailOpen] = React.useState(false);
  const hasTeamSection = showTeamContributions && teamContributions.length > 0;

  const realizedPercent = React.useMemo(() => {
    const rev = parseCompactRupiah(totalRevenueLabel);
    const est = parseCompactRupiah(totalPipelineLabel);
    const total = rev + est;
    if (total <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((rev / total) * 100)));
  }, [totalRevenueLabel, totalPipelineLabel]);

  const targetClamped = Math.min(100, Math.max(0, targetPercentage));

  return (
    <Card className='rounded-2xl border-0 bg-linear-to-r from-[#1D4ED8] via-[#2563EB] to-[#3B82F6] py-0 text-white shadow-sm ring-0'>
      <CardContent className='p-4 sm:p-5 lg:px-6 lg:py-5'>
        <div
          className={cn(
            'flex flex-col gap-4',
            hasTeamSection && 'lg:flex-row lg:items-stretch lg:justify-between lg:gap-7 xl:gap-9',
          )}
        >
          <div className='flex items-start justify-between gap-2 lg:hidden'>
            <div className='flex flex-col gap-0.5'>
              <span className='text-xs sm:text-sm font-medium text-white/90'>
                Estimasi pipeline aktif
              </span>
              {isLoading ? (
                <Skeleton className='h-7 sm:h-8 w-36 rounded-lg bg-white/20' />
              ) : (
                <span className='text-lg sm:text-xl font-bold tracking-tight text-white tabular-nums'>
                  {totalPipelineLabel}
                </span>
              )}
              {isLoading ? (
                <Skeleton className='mt-0.5 h-4 w-28 rounded-md bg-white/20' />
              ) : (
                <span className='text-xs font-semibold text-emerald-300 tabular-nums'>
                  Revenue: {totalRevenueLabel}
                </span>
              )}
            </div>

            <div className='flex flex-col items-end gap-1.5'>
              {isLoading ? (
                <Skeleton className='h-6 w-24 rounded-full bg-white/20' />
              ) : (
                <Badge className='h-6 rounded-full border-0 bg-white/20 px-3 text-[11px] sm:text-xs font-medium text-white hover:bg-white/25'>
                  {activeTicketsCount} tiket aktif
                </Badge>
              )}
              <span className='text-xs sm:text-sm font-normal text-white/90'>
                Target bulan ini {targetPercentage}%
              </span>
            </div>
          </div>

          <div
            className={cn(
              'hidden lg:flex flex-col justify-between gap-3',
              hasTeamSection ? 'lg:w-[340px] xl:w-[380px] lg:shrink-0' : 'w-full',
            )}
          >
            <div className='flex flex-col gap-1.5'>
              <div className='flex items-center gap-1.5'>
                <span className='text-xs sm:text-sm font-medium text-white/90'>
                  Pendapatan Terealisasi
                </span>
                <PipelineInfoTooltip
                  label='Informasi pendapatan terealisasi'
                  title='Pendapatan terealisasi'
                  description='Total nilai tiket yang sudah selesai dan masuk sebagai pendapatan. Angka setelah "dari" adalah nilai semua tiket aktif, dan garis putih menandai target bulan ini.'
                />
              </div>

              {isLoading ? (
                <Skeleton className='h-8 w-44 rounded-lg bg-white/20' />
              ) : (
                <div className='flex flex-wrap items-baseline gap-2'>
                  <span className='text-xl sm:text-2xl xl:text-[28px] leading-tight font-bold tracking-tight text-emerald-300 tabular-nums'>
                    {totalRevenueLabel}
                  </span>
                  <span className='text-xs sm:text-sm font-medium text-white/90 tabular-nums'>
                    dari {totalPipelineLabel}
                  </span>
                </div>
              )}
            </div>

            <div className='relative h-2 w-full rounded-full bg-white/20'>
              <div
                className='h-full rounded-full bg-emerald-400 transition-all duration-300'
                style={{ width: `${realizedPercent}%` }}
              />
              <span
                aria-hidden
                className='absolute top-1/2 h-3.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-xs'
                style={{ left: `${targetClamped}%` }}
              />
            </div>

            <div className='flex items-center justify-between gap-2'>
              {isLoading ? (
                <Skeleton className='h-6 w-24 rounded-full bg-white/20' />
              ) : (
                <Badge className='h-6 rounded-full border-0 bg-white/20 px-3 text-[11px] sm:text-xs font-medium text-white hover:bg-white/25'>
                  {activeTicketsCount} tiket aktif
                </Badge>
              )}
              <span className='text-xs font-normal text-white/90 whitespace-nowrap'>
                Target bulan ini {targetPercentage}%
              </span>
            </div>
          </div>

          {hasTeamSection && (
            <div className='flex flex-1 min-w-0 flex-col justify-between gap-2.5 border-t border-white/15 pt-3 lg:border-t-0 lg:pt-0'>
              <div className='flex items-center justify-between gap-2'>
                <div className='flex items-center gap-1.5'>
                  <span className='text-xs sm:text-sm font-medium text-white/90'>
                    Kontribusi Anggota Tim:
                  </span>
                  <PipelineInfoTooltip
                    label='Informasi kontribusi anggota tim'
                    title='Kontribusi anggota tim'
                    description='Tiap kartu menunjukkan jumlah tiket yang ditangani, persentase tiket yang sudah selesai, dan pendapatan yang dihasilkan anggota tersebut.'
                  />
                </div>
                <button
                  type='button'
                  onClick={() => setDetailOpen(true)}
                  className='text-xs sm:text-sm font-medium text-white underline underline-offset-2 hover:text-white/80 cursor-pointer shrink-0'
                >
                  Lihat Rincian
                </button>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-3 gap-2.5'>
                {teamContributions.slice(0, 3).map((member) => {
                  const closingClamped = Math.min(100, Math.max(0, member.closingRate));
                  return (
                    <div
                      key={member.id}
                      className='flex flex-col justify-between gap-2.5 rounded-xl border border-white/15 bg-white/15 p-3 backdrop-blur-xs transition-colors hover:bg-white/20'
                    >
                      <div className='flex items-start justify-between gap-2'>
                        <span className='text-xs sm:text-sm font-semibold text-white leading-snug line-clamp-2 min-w-0'>
                          {member.name}
                        </span>
                        <span className='text-xs sm:text-sm font-bold text-emerald-300 shrink-0 tabular-nums'>
                          {member.revenueLabel ?? member.valueLabel}
                        </span>
                      </div>

                      <div className='flex flex-col gap-1.5'>
                        <div className='flex items-center justify-between gap-2 text-[11px] font-medium text-white/85 tabular-nums'>
                          <span>{member.ticketCount} Tiket</span>
                          <span>{member.closingRate}%</span>
                        </div>
                        <div className='h-1.5 w-full overflow-hidden rounded-full bg-white/25'>
                          <div
                            className='h-full rounded-full bg-white transition-all duration-300'
                            style={{ width: `${closingClamped}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <TeamDetailModal
                open={detailOpen}
                onOpenChange={setDetailOpen}
                squadLabel={squadLabel}
                members={teamContributions}
                totalTickets={activeTicketsCount}
                totalEstimasiLabel={totalPipelineLabel}
                totalRevenueLabel={totalRevenueLabel}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
