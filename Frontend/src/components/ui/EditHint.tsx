import type { ReactNode } from 'react';
import { isInDashboard, type EditAttribute } from '@/lib/sanity/dashboard';

/** Marks the place of an empty section in the dashboard, where it can be clicked. Visitors never see it. */
export function EditHint({ edit, children }: { edit?: EditAttribute; children: ReactNode }) {
  if (!isInDashboard) return null;
  return (
    <div className="container-main py-4">
      <p
        className="rounded-xl border border-dashed border-gold-accent bg-surface-container-low p-6 text-center font-body-md text-sm text-on-surface-variant"
        {...edit}
      >
        {children}
      </p>
    </div>
  );
}
