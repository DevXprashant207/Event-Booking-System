/** Styled select primitive for filters/forms. */
import type { SelectHTMLAttributes } from 'react';

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
};

export const Select = ({ label, error, options, className = '', id, ...props }: Props) => {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');
  const errorId = `${selectId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-[#6f7c97] outline-none focus:border-[#6366f1]/60 focus:ring-2 focus:ring-[#6366f1]/20 transition-colors appearance-none bg-no-repeat bg-right pr-10 ${error ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20' : ''} ${className}`.trim()}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#0e1424]">
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="text-[11px] text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

Select.displayName = 'Select';