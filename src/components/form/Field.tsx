import { ReactNode, useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';

export function Field({ label, error, required, hint, children }: {
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="field-label">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export function TextInput({ value, onChange, placeholder, error, type = 'text' }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: boolean;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`field-input ${error ? 'field-input-error' : ''}`}
    />
  );
}

export function TextArea({ value, onChange, placeholder, rows = 3, hint }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  hint?: string;
}) {
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="field-input resize-y"
      />
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export function MonthYearInput({ value, onChange }: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      type="month"
      value={value ? value.split('/').reverse().join('-').slice(0, 7) : ''}
      onChange={(e) => {
        if (!e.target.value) return onChange('');
        const [y, m] = e.target.value.split('-');
        onChange(`${parseInt(m, 10)}/${y}`);
      }}
      className="field-input"
    />
  );
}

export function SectionCard({ title, subtitle, action, children, defaultOpen = true, collapsible = false }: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  collapsible?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card overflow-hidden">
      <div
        className={`flex items-center justify-between gap-3 px-5 py-4 ${collapsible ? 'cursor-pointer select-none hover:bg-ink-50' : ''}`}
        onClick={collapsible ? () => setOpen((o) => !o) : undefined}
      >
        <div>
          <h3 className="text-sm font-bold text-ink-900">{title}</h3>
          {subtitle && <p className="text-xs text-ink-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2" onClick={(e) => collapsible && e.stopPropagation()}>
          {action}
          {collapsible && (
            <button onClick={() => setOpen((o) => !o)} className="text-ink-400 hover:text-ink-700 transition-colors" aria-label={open ? 'Collapse' : 'Expand'}>
              <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>
      {open && <div className="border-t border-ink-100 px-5 py-4">{children}</div>}
    </div>
  );
}

export function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className="btn-secondary !py-1.5 !px-3 text-xs">
      <Plus size={14} /> {label}
    </button>
  );
}

export function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
      aria-label="Remove"
    >
      <Trash2 size={14} /> Remove
    </button>
  );
}

export function ItemBox({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-ink-100 bg-ink-50/50 p-4 space-y-3 animate-fade-up">
      {children}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-ink-900' : 'bg-ink-200'}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : ''}`} />
      </button>
      <span className="text-sm text-ink-700">{label}</span>
    </label>
  );
}
