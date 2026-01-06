import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface Props {
  message: string;

  icon: LucideIcon;

  action?: React.ReactNode;
}

export const EmptyState: React.FC<Props> = ({ message, icon: Icon, action }) => {
  return (
    <div className="flex h-[300px] flex-col items-center justify-center px-6 text-center text-textSecondary animate-fadeIn select-none">
      <div className="mb-4 rounded-full bg-white/5 p-5 ring-1 ring-white/10 shadow-lg">
        <Icon size={32} className="opacity-60 text-primary" />
      </div>
      <p className="text-xs font-medium leading-relaxed opacity-80 max-w-[220px]">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
