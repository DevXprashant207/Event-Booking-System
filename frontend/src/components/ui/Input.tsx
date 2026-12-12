/** Styled text input primitive for forms and filters. */
import type { InputHTMLAttributes } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
};

export const Input = ({ label, error, helperText, leftIcon, className = '', id, ...props }: Props) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7f8ca7]">
            {leftIcon}
          </div>
        )}
        <input
          id={inputId}
          className={`h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 text-sm text-white placeholder:text-[#6f7c97] outline-none focus:border-[#6366f1]/60 focus:ring-2 focus:ring-[#6366f1]/20 transition-colors ${error ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20' : ''} ${className}`.trim()}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          {...props}
        />
      </div>
      {error && (
        <p id={errorId} className="text-[11px] text-rose-400" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-[11px] text-[#9aa4bf]">
          {helperText}
        </p>
      )}
    </div>
  );
};

Input.displayName = 'Input';