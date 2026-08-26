import type { ReactNode } from 'react';

type FormFieldProps = {
  label: string;
  htmlFor: string;
  error?: string | undefined;
  children: ReactNode;
};

export function FormField({ label, htmlFor, error, children }: FormFieldProps) {
  return (
    <div className="mb-3.5">
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-bold text-ink-dim">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-[11.5px] text-pink">{error}</p> : null}
    </div>
  );
}
