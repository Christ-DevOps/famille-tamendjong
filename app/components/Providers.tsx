'use client';

import type { ReactNode } from 'react';
import { ToastProvider } from '@/app/components/ui/toast';

export default function Providers({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
