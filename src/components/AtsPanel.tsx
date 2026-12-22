import { AtsAnalysis } from '@/types';
import { CheckCircle2, XCircle, Info } from 'lucide-react';

interface Props {
  analysis: AtsAnalysis;
}

function Ring({ value, label }: { value: number; label: string }) {
  const color = value >= 80 ? '#16a34a' : value >= 60 ? '#ca8a04' : '#dc2626';
  const circumference = 2 * Math.PI * 26;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="26" fill="none" stroke="#e8eaed" strokeWidth="6" />
        <circle
          cx="32" cy="32" r="26" fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          strokeLinecap="round"
          transform="rotate(-90 32 32)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
        <text x="32" y="37" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1d222b">{value}</text>
      </svg>
      <span className="text-[11px] font-medium text-ink-500 text-center leading-tight">{label}</span>
    </div>
  );
}

export default function AtsPanel({ analysis }: Props) {
  const { score, sections, checks } = analysis;
  const passed = checks.filter((c) => c.passed).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-extrabold text-ink-900">{score}</span>
          <span className="text-lg text-ink-400 font-semibold">/100</span>
        </div>
        <div className="text-xs text-ink-500 leading-relaxed">
          <p className="font-semibold text-ink-700">{passed}/{checks.length} checks passed</p>
          <p>A transparent formatting-and-content score, not a real ATS vendor result. No score can guarantee interviews.</p>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        <Ring value={sections.formatting} label="Formatting" />
        <Ring value={sections.completeness} label="Completeness" />
        <Ring value={sections.keywords} label="Keywords" />
        <Ring value={sections.content} label="Content" />
        <Ring value={sections.readability} label="Readability" />
      </div>

      <div className="space-y-1.5">
        {checks.map((check) => (
          <div key={check.id} className="flex items-start gap-2.5 rounded-lg px-3 py-2 bg-ink-50">
            {check.passed ? (
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-green-600" />
            ) : (
              <XCircle size={16} className="mt-0.5 shrink-0 text-red-500" />
            )}
            <div className="min-w-0">
              <p className={`text-sm font-medium ${check.passed ? 'text-ink-600' : 'text-ink-900'}`}>{check.label}</p>
              {!check.passed && (
                <p className="text-xs text-ink-500 mt-0.5 flex items-start gap-1">
                  <Info size={11} className="mt-0.5 shrink-0" /> {check.detail}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
