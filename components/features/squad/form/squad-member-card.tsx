import { Trash2, UserRound } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { formatRoleLabel } from '@/lib/auth-helpers';
import type { SquadMember } from '@/types/squad.types';

interface SquadMemberCardProps {
  member: SquadMember;
  onRemove?: () => void;
}

export function SquadMemberCard({ member, onRemove }: SquadMemberCardProps) {
  return (
    <div className='flex items-center gap-2.5 sm:gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3 sm:p-3.5'>
      <Avatar className='after:border-0 sm:size-10'>
        <AvatarFallback className='bg-blue-100/80 text-slate-800'>
          <UserRound className='size-4 sm:size-4.5' />
        </AvatarFallback>
      </Avatar>

      <div className='flex min-w-0 flex-1 flex-col gap-0.5 text-xs sm:text-xs text-secondary-foreground'>
        <span className='truncate text-xs sm:text-sm font-bold text-foreground'>
          {member.nama}{' '}
          <span className='font-medium text-secondary-foreground'>
            ({formatRoleLabel(member.role)})
          </span>
        </span>
        <span>{member.no_telp}</span>
        <span className='truncate'>{member.email}</span>
      </div>

      {onRemove && (
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          onClick={onRemove}
          title='Keluarkan dari squad'
          className='text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer'
        >
          <Trash2 className='size-4' />
        </Button>
      )}
    </div>
  );
}
