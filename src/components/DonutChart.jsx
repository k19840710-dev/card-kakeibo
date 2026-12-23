import React from 'react';

// Tailwindのカラー名 → 実際の色（SVGのstroke/fillはクラス名を解釈できないため）。
// CATEGORIESで使っている色名だけカバーしていれば十分。
const HEX_MAP = {
  amber: '#d97706',
  lime: '#65a30d',
  indigo: '#4f46e5',
  rose: '#e11d48',
  orange: '#ea580c',
  pink: '#db2777',
  fuchsia: '#c026d3',
  emerald: '#059669',
  sky: '#0284c7',
  violet: '#7c3aed',
  gray: '#4b5563',
  cyan: '#0891b2',
  teal: '#0d9488',
};

export function colorNameToHex(name) {
  return HEX_MAP[name] || '#64748b';
}

/**
 * ライブラリを使わない自前SVGのドーナツグラフ（TrendChart.jsxと同じ方針）。
 * props.slices: [{ id, label, value, colorName }]
 * props.centerLabel / props.centerValue: 中央に表示するラベルと値
 */
export default function DonutChart({ slices, centerLabel, centerValue, showLegend = true }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const size = 160;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  const visibleSlices = slices.filter((s) => s.value > 0);
  const segments = total > 0 ? visibleSlices.map((s) => {
    const fraction = s.value / total;
    const dash = fraction * circumference;
    const seg = { ...s, dash, gap: circumference - dash, offset };
    offset += dash;
    return seg;
  }) : [];

  return (
    <div className={`flex ${showLegend ? 'flex-col sm:flex-row items-center gap-6' : 'justify-center'}`}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
          {segments.map((seg) => (
            <circle
              key={seg.id}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={colorNameToHex(seg.colorName)}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.dash} ${seg.gap}`}
              strokeDashoffset={-seg.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="text-[10px] text-slate-500">{centerLabel}</span>
          <span className="text-base font-bold text-slate-900">{centerValue}</span>
        </div>
      </div>

      {showLegend && (
        <div className="flex-1 w-full space-y-1.5 min-w-0">
          {visibleSlices.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-2">データがありません</p>
          ) : (
            visibleSlices.map((s) => (
              <div key={s.id} className="flex items-center justify-between text-sm gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: colorNameToHex(s.colorName) }} />
                  <span className="text-slate-600 truncate">{s.label}</span>
                </div>
                <div className="grid grid-cols-[5.75rem_2.75rem] items-baseline gap-1.5 shrink-0 tabular-nums">
                  <span className="flex items-baseline justify-between font-bold text-slate-900"><span>¥</span><span>{s.value.toLocaleString()}</span></span>
                  <span className="text-xs text-slate-500 text-right">
                    ({total > 0 ? Math.round((s.value / total) * 100) : 0}%)
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
