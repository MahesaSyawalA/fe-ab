'use client';

import * as React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import type { ProspekEditPoDrawerProps } from './edit-po/edit-po-content';
import { ProspekEditPoModal } from './edit-po/prospek-edit-po-modal';
import { ProspekEditPoSheet } from './edit-po/prospek-edit-po-sheet';

export type { ProspekEditPoDrawerProps };

export function ProspekEditPoDrawer(props: ProspekEditPoDrawerProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return <ProspekEditPoSheet {...props} />;
  }

  return <ProspekEditPoModal {...props} />;
}
