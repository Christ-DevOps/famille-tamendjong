'use client';

import { motion } from 'framer-motion';

export default function ProgressBar({ etape }: { etape: 1 | 2 }) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex justify-between text-xs font-semibold text-indigo">
        <span>Progression</span>
        <span>{etape === 1 ? '50%' : '100%'}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-border">
        <motion.div
          className="h-full rounded-full bg-gold"
          animate={{ width: etape === 1 ? '50%' : '100%' }}
        />
      </div>
    </div>
  );
}
