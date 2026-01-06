import React from 'react';

interface Props {
  children: React.ReactNode;
}

export const MainLayout: React.FC<Props> = ({ children }) => {
  return (
    <div className="flex h-screen flex-col bg-bg font-sans text-textPrimary overflow-hidden">
      {children}
    </div>
  );
};
