'use client';

import type { CSSProperties } from 'react';
import { useStudio } from '@/lib/state/studio-store';
import type { ColorOverride } from '@/lib/types';

const DEFAULT_PRESET = {
  label: 'Default',
  primary: '#F4622A',
  accent: '#00C8F0',
} as const;

const PRESETS = [
  DEFAULT_PRESET,
  {
    label: 'Cyan-Lead',
    primary: '#00C8F0',
    accent: '#F4622A',
  },
  {
    label: 'Deep-Orange',
    primary: '#E8391D',
    accent: '#00C8F0',
  },
  {
    label: 'Trust',
    primary: '#F4622A',
    accent: '#00A8CC',
  },
  {
    label: 'Light-Orange',
    primary: '#FF8C5A',
    accent: '#0A0A0A',
  },
  {
    label: 'Mono',
    primary: '#0A0A0A',
    accent: '#F4622A',
  },
] satisfies Array<ColorOverride & { label: string; primary: string; accent: string }>;

const barStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const presetButtonStyle: CSSProperties = {
  display: 'flex',
  width: 48,
  height: 24,
  padding: 0,
  border: '2px solid #0A0A0A',
  borderRadius: 0,
  background: 'transparent',
  cursor: 'pointer',
};

const swatchHalfStyle: CSSProperties = {
  width: '50%',
  height: '100%',
};

const pickerWrapStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const colorInputStyle: CSSProperties = {
  width: 28,
  height: 22,
  padding: 0,
  border: '2px solid #0A0A0A',
  borderRadius: 0,
  boxShadow: '2px 2px 0 #0A0A0A',
  background: 'transparent',
  cursor: 'pointer',
};

const utilityLabelStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: 0,
  lineHeight: 1,
  textTransform: 'uppercase',
};

export function ColorPresetBar() {
  const colors = useStudio((state) => state.colors);
  const setColors = useStudio((state) => state.setColors);

  const primary = colors.primary ?? DEFAULT_PRESET.primary;
  const accent = colors.accent ?? DEFAULT_PRESET.accent;

  const applyPreset = (preset: ColorOverride & { primary: string; accent: string }) => {
    setColors({ primary: preset.primary, accent: preset.accent });
  };

  return (
    <div aria-label="Color presets" style={barStyle}>
      {PRESETS.map((preset) => {
        const isActive = primary === preset.primary && accent === preset.accent;

        return (
          <button
            aria-label={`Use ${preset.label} colors`}
            key={preset.label}
            onClick={() => applyPreset(preset)}
            style={{
              ...presetButtonStyle,
              boxShadow: isActive ? '2px 2px 0 #0A0A0A' : 'none',
            }}
            title={`Use ${preset.label} colors`}
            type="button"
          >
            <span aria-hidden="true" style={{ ...swatchHalfStyle, background: preset.primary }} />
            <span aria-hidden="true" style={{ ...swatchHalfStyle, background: preset.accent }} />
          </button>
        );
      })}

      <div style={pickerWrapStyle}>
        <label style={utilityLabelStyle}>
          <span className="sr-only">Custom primary color</span>
          <input
            aria-label="Custom primary color"
            onChange={(event) => setColors({ primary: event.target.value, accent })}
            style={colorInputStyle}
            title="Custom primary color"
            type="color"
            value={primary}
          />
        </label>
        <label style={utilityLabelStyle}>
          <span className="sr-only">Custom accent color</span>
          <input
            aria-label="Custom accent color"
            onChange={(event) => setColors({ primary, accent: event.target.value })}
            style={colorInputStyle}
            title="Custom accent color"
            type="color"
            value={accent}
          />
        </label>
      </div>
    </div>
  );
}
