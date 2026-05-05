import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X } from 'lucide-react';

const NumberInput = ({ value, onChange, placeholder, unit }) => (
  <div className="relative">
    <input
      type="number"
      step={unit === '°F' ? '0.1' : '1'}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 font-jost text-sm pr-10 outline-none"
      style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
      onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
      onBlur={e => e.target.style.borderColor = 'var(--line)'}
    />
    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-jost text-xs" style={{ color: 'var(--text3)' }}>
      {unit}
    </span>
  </div>
);

const STRESS_OPTIONS = [
  { value: 'low',      label: 'Low',  color: '#7AAE7A' },
  { value: 'moderate', label: 'Mod',  color: '#E4A83C' },
  { value: 'high',     label: 'High', color: '#E07070' },
];

export default function EditReadingModal({ reading, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    waking_temp:    reading.waking_temp    ?? '',
    postmeal_temp:  reading.postmeal_temp  ?? '',
    waking_pulse:   reading.waking_pulse   ?? '',
    postmeal_pulse: reading.postmeal_pulse ?? '',
    sleep_hours:    reading.sleep_hours    ?? '',
    weight:         reading.weight         ?? '',
    stress_level:   reading.stress_level   ?? '',
    notes:          reading.notes          ?? '',
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const mutation = useMutation({
    mutationFn: (data) => base44.entities.Reading.update(reading.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] });
      onClose();
    },
  });

  const handleSave = () => {
    const payload = { ...form };
    ['waking_temp', 'postmeal_temp', 'waking_pulse', 'postmeal_pulse', 'sleep_hours', 'weight'].forEach(k => {
      if (payload[k] !== '' && payload[k] != null) payload[k] = parseFloat(payload[k]);
      else delete payload[k];
    });
    if (!payload.stress_level) delete payload.stress_level;
    mutation.mutate(payload);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ backgroundColor: 'rgba(8,9,16,0.88)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm" style={{ backgroundColor: 'var(--panel2)', border: '1px solid var(--line)' }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--line)' }}>
          <span className="font-cinzel text-sm tracking-widest uppercase" style={{ color: 'var(--text)' }}>
            Edit Entry
          </span>
          <button onClick={onClose} style={{ color: 'var(--text3)' }}>
            <X size={15} />
          </button>
        </div>

        <div className="px-5 py-5 space-y-4">
          {/* Temperature + Pulse */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'rgba(200,132,26,0.6)' }}>Waking Temp</div>
              <NumberInput value={form.waking_temp} onChange={v => set('waking_temp', v)} placeholder="97.8" unit="°F" />
            </div>
            <div>
              <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'rgba(200,132,26,0.6)' }}>Post-meal Temp</div>
              <NumberInput value={form.postmeal_temp} onChange={v => set('postmeal_temp', v)} placeholder="98.6" unit="°F" />
            </div>
            <div>
              <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'rgba(122,174,122,0.7)' }}>Waking Pulse</div>
              <NumberInput value={form.waking_pulse} onChange={v => set('waking_pulse', v)} placeholder="72" unit="bpm" />
            </div>
            <div>
              <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'rgba(122,174,122,0.7)' }}>Post-meal Pulse</div>
              <NumberInput value={form.postmeal_pulse} onChange={v => set('postmeal_pulse', v)} placeholder="78" unit="bpm" />
            </div>
          </div>

          {/* Context */}
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1rem' }}>
            <div className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text3)' }}>Context</div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'var(--text3)' }}>Sleep</div>
                <NumberInput value={form.sleep_hours} onChange={v => set('sleep_hours', v)} placeholder="7.5" unit="hrs" />
              </div>
              <div>
                <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'var(--text3)' }}>Weight</div>
                <NumberInput value={form.weight} onChange={v => set('weight', v)} placeholder="165" unit="lbs" />
              </div>
            </div>
            <div>
              <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'var(--text3)' }}>Stress level</div>
              <div className="flex gap-2">
                {STRESS_OPTIONS.map(({ value, label, color }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => set('stress_level', form.stress_level === value ? '' : value)}
                    className="flex-1 py-1.5 rounded font-jost text-xs tracking-wider uppercase transition-all"
                    style={{
                      backgroundColor: form.stress_level === value ? `${color}22` : 'rgba(237,228,206,0.04)',
                      border: `1px solid ${form.stress_level === value ? `${color}66` : 'var(--line)'}`,
                      color: form.stress_level === value ? color : 'var(--text3)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <div className="font-jost text-xs tracking-widest uppercase mb-1.5" style={{ color: 'var(--text3)' }}>Notes</div>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={2}
              className="w-full px-3 py-2 font-jost text-sm outline-none resize-none"
              style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
              onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
              onBlur={e => e.target.style.borderColor = 'var(--line)'}
            />
          </div>
        </div>

        <div className="flex gap-3 px-5 pb-5">
          <button
            onClick={onClose}
            className="flex-1 py-2 font-jost text-sm tracking-widest uppercase"
            style={{ border: '1px solid var(--line)', color: 'var(--text3)' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={mutation.isPending}
            className="flex-1 py-2 font-jost text-sm tracking-widest uppercase"
            style={{ backgroundColor: 'rgba(200,132,26,0.18)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.35)' }}
          >
            {mutation.isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
