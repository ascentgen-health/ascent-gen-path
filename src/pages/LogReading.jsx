import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { cToF, fToC } from '@/lib/gq';
import { CheckCircle, Clock, Moon, Zap } from 'lucide-react';

const Field = ({ label, hint, error, children }) => (
  <div>
    <label className="font-jost text-xs tracking-widest uppercase block mb-1" style={{ color: 'var(--text2)' }}>
      {label}
    </label>
    {children}
    {error && <p className="font-jost text-xs mt-1" style={{ color: '#E07070' }}>{error}</p>}
    {!error && hint && <p className="font-jost text-xs mt-1" style={{ color: 'var(--text3)' }}>{hint}</p>}
  </div>
);

const NumberInput = ({ value, onChange, placeholder, unit }) => (
  <div className="relative">
    <input
      type="number"
      step={unit === '°F' || unit === '°C' ? '0.1' : '1'}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded px-4 py-3 font-jost text-sm pr-12 outline-none transition-all"
      style={{
        backgroundColor: 'rgba(237,228,206,0.04)',
        border: '1px solid var(--line)',
        color: 'var(--text)',
      }}
      onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
      onBlur={e => e.target.style.borderColor = 'var(--line)'}
    />
    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-jost text-xs" style={{ color: 'var(--text3)' }}>
      {unit}
    </span>
  </div>
);

const PulseTimer = ({ onComplete }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    let interval;
    if (isRunning && seconds > 0) {
      interval = setInterval(() => setSeconds(s => s - 1), 1000);
    } else if (seconds === 0 && isRunning) {
      setIsRunning(false);
      if (onComplete) onComplete();
    }
    return () => clearInterval(interval);
  }, [isRunning, seconds, onComplete]);

  const start = () => { setSeconds(60); setIsRunning(true); };
  const stop  = () => setIsRunning(false);

  if (!isRunning && seconds === 60) {
    return (
      <button
        type="button"
        onClick={start}
        className="flex items-center gap-1 px-2 py-1 rounded text-xs font-jost tracking-widest uppercase transition-all"
        style={{ backgroundColor: 'rgba(200,132,26,0.15)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.3)' }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.25)'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.15)'}
      >
        <Clock size={12} />
        Timer
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="font-jost text-sm font-medium" style={{ color: seconds === 0 ? '#7AAE7A' : '#E4A83C', minWidth: '2.5rem' }}>
        {seconds}s
      </span>
      {isRunning ? (
        <button type="button" onClick={stop} className="px-2 py-1 rounded text-xs font-jost tracking-widest uppercase" style={{ backgroundColor: 'rgba(200,132,26,0.15)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.3)' }}>Stop</button>
      ) : (
        <button type="button" onClick={start} className="px-2 py-1 rounded text-xs font-jost tracking-widest uppercase" style={{ backgroundColor: 'rgba(200,132,26,0.15)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.3)' }}>Resume</button>
      )}
    </div>
  );
};

const STRESS_OPTIONS = [
  { value: 'low',      label: 'Low',      color: '#7AAE7A' },
  { value: 'moderate', label: 'Moderate', color: '#E4A83C' },
  { value: 'high',     label: 'High',     color: '#E07070' },
];

export default function LogReading() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [unit, setUnit] = useState(() => localStorage.getItem('ascentgen_unit') || 'F');
  const [saved, setSaved] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const today = format(new Date(), 'yyyy-MM-dd');

  const [form, setForm] = useState({
    date: today,
    waking_temp: '',
    postmeal_temp: '',
    waking_pulse: '',
    postmeal_pulse: '',
    temp_location: 'oral',
    sleep_hours: '',
    stress_level: '',
    weight: '',
    notes: '',
  });

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const mutation = useMutation({
    mutationFn: async (data) => {
      const payload = { ...data };
      if (unit === 'C') {
        if (payload.waking_temp)   payload.waking_temp   = cToF(parseFloat(payload.waking_temp));
        if (payload.postmeal_temp) payload.postmeal_temp = cToF(parseFloat(payload.postmeal_temp));
      }
      ['waking_temp', 'postmeal_temp', 'waking_pulse', 'postmeal_pulse', 'sleep_hours', 'weight'].forEach(k => {
        if (payload[k] !== '' && payload[k] != null) payload[k] = parseFloat(payload[k]);
        else delete payload[k];
      });
      if (!payload.stress_level) delete payload.stress_level;
      return base44.entities.Reading.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] });
      const hasPostmeal = form.postmeal_temp !== '' || form.postmeal_pulse !== '';
      setSaveMessage(
        hasPostmeal
          ? "Today's readings saved · GQ and trends adjust as your streak grows."
          : "Waking readings saved · Post-meal can be added later today."
      );
      setSaved(true);
      setTimeout(() => navigate('/'), 1500);
    },
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    const u = unit;

    const tempMin = u === 'F' ? 95.0 : 35.0;
    const tempMax = u === 'F' ? 104.0 : 40.0;
    const pulseMin = 30;
    const pulseMax = 200;

    if (form.waking_temp !== '') {
      const v = parseFloat(form.waking_temp);
      if (isNaN(v) || v < tempMin || v > tempMax)
        errs.waking_temp = `Enter a valid temp (${tempMin}–${tempMax}°${u})`;
    }
    if (form.postmeal_temp !== '') {
      const v = parseFloat(form.postmeal_temp);
      if (isNaN(v) || v < tempMin || v > tempMax)
        errs.postmeal_temp = `Enter a valid temp (${tempMin}–${tempMax}°${u})`;
    }
    if (form.waking_pulse !== '') {
      const v = parseFloat(form.waking_pulse);
      if (isNaN(v) || v < pulseMin || v > pulseMax)
        errs.waking_pulse = `Enter a valid pulse (${pulseMin}–${pulseMax} bpm)`;
    }
    if (form.postmeal_pulse !== '') {
      const v = parseFloat(form.postmeal_pulse);
      if (isNaN(v) || v < pulseMin || v > pulseMax)
        errs.postmeal_pulse = `Enter a valid pulse (${pulseMin}–${pulseMax} bpm)`;
    }
    if (form.sleep_hours !== '') {
      const v = parseFloat(form.sleep_hours);
      if (isNaN(v) || v < 0 || v > 24)
        errs.sleep_hours = 'Enter hours between 0 and 24';
    }
    if (form.weight !== '') {
      const v = parseFloat(form.weight);
      if (isNaN(v) || v < 50 || v > 700)
        errs.weight = 'Enter a valid weight (50–700 lbs)';
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    mutation.mutate(form);
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <CheckCircle size={40} style={{ color: '#7AAE7A' }} className="mb-4" />
        <p className="font-cinzel text-lg tracking-widest uppercase mb-2" style={{ color: 'var(--text)' }}>Reading Logged</p>
        <p className="font-jost text-sm text-center max-w-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
          {saveMessage}
        </p>
      </div>
    );
  }

  const tempUnit         = unit === 'F' ? '°F' : '°C';
  const wakingPlaceholder   = unit === 'F' ? '97.8' : '36.6';
  const postmealPlaceholder = unit === 'F' ? '98.6' : '37.0';

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="w-px h-10 shrink-0" style={{ background: 'linear-gradient(to bottom, transparent, #C8841A, transparent)' }} />
        <div>
          <h2 className="font-cinzel text-xl tracking-widest uppercase" style={{ color: 'var(--text)' }}>Today's readings</h2>
          <p className="font-jost text-sm mt-1" style={{ color: 'var(--text2)' }}>
            Log waking and post-meal temperature and pulse. Any field can be completed later in the day.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Date */}
        <Field label="Date">
          <input
            type="date"
            value={form.date}
            onChange={e => setField('date', e.target.value)}
            className="w-full rounded px-4 py-3 font-jost text-sm outline-none"
            style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
          />
        </Field>

        {/* Unit toggle */}
        <div className="flex items-center gap-3">
          <span className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text2)' }}>Unit</span>
          <div className="flex rounded overflow-hidden" style={{ border: '1px solid var(--line)' }}>
            {['F', 'C'].map(u => (
              <button
                key={u}
                type="button"
                onClick={() => { setUnit(u); localStorage.setItem('ascentgen_unit', u); }}
                className="px-4 py-1.5 font-jost text-sm transition-all"
                style={{
                  backgroundColor: unit === u ? 'rgba(200,132,26,0.2)' : 'transparent',
                  color: unit === u ? '#E4A83C' : 'var(--text2)',
                }}
              >
                °{u}
              </button>
            ))}
          </div>
        </div>

        {/* Temperature */}
        <div className="pt-2">
          <p className="font-jost text-xs tracking-widest uppercase mb-4" style={{ color: 'rgba(200,132,26,0.6)' }}>Temperature</p>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Waking temperature" hint="In bed before getting up. Same thermometer location each day." error={errors.waking_temp}>
              <NumberInput value={form.waking_temp} onChange={v => { setField('waking_temp', v); setErrors(e => ({ ...e, waking_temp: null })); }} placeholder={wakingPlaceholder} unit={tempUnit} />
            </Field>
            <Field label="Post-meal temperature" hint="40-60 minutes after a substantial meal." error={errors.postmeal_temp}>
              <NumberInput value={form.postmeal_temp} onChange={v => { setField('postmeal_temp', v); setErrors(e => ({ ...e, postmeal_temp: null })); }} placeholder={postmealPlaceholder} unit={tempUnit} />
            </Field>
          </div>
        </div>

        {/* Pulse */}
        <div>
          <p className="font-jost text-xs tracking-widest uppercase mb-4" style={{ color: 'rgba(122,174,122,0.7)' }}>Pulse</p>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Waking pulse" hint="At rest, before getting up. Count for 60 seconds." error={errors.waking_pulse}>
              <div className="space-y-2">
                <NumberInput value={form.waking_pulse} onChange={v => { setField('waking_pulse', v); setErrors(e => ({ ...e, waking_pulse: null })); }} placeholder="75" unit="bpm" />
                <PulseTimer />
              </div>
            </Field>
            <Field label="Post-meal pulse" hint="Same time as post-meal temp. Full 60 seconds." error={errors.postmeal_pulse}>
              <div className="space-y-2">
                <NumberInput value={form.postmeal_pulse} onChange={v => { setField('postmeal_pulse', v); setErrors(e => ({ ...e, postmeal_pulse: null })); }} placeholder="85" unit="bpm" />
                <PulseTimer />
              </div>
            </Field>
          </div>
        </div>

        {/* Thermometer location */}
        <Field label="Thermometer location">
          <div className="flex gap-2">
            {['oral', 'axillary'].map(loc => (
              <button
                key={loc}
                type="button"
                onClick={() => setField('temp_location', loc)}
                className="flex-1 py-2 rounded font-jost text-sm capitalize transition-all"
                style={{
                  backgroundColor: form.temp_location === loc ? 'rgba(200,132,26,0.15)' : 'rgba(237,228,206,0.04)',
                  border: `1px solid ${form.temp_location === loc ? 'rgba(200,132,26,0.4)' : 'var(--line)'}`,
                  color: form.temp_location === loc ? '#E4A83C' : 'var(--text2)',
                }}
              >
                {loc}
              </button>
            ))}
          </div>
        </Field>

        {/* Divider */}
        <div className="pt-2" style={{ borderTop: '1px solid var(--line)' }} />

        {/* Context — Sleep */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Moon size={13} style={{ color: 'var(--text3)' }} />
            <p className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text3)' }}>
              Context — helps reveal patterns
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Sleep last night" hint="Hours of sleep before waking." error={errors.sleep_hours}>
              <NumberInput value={form.sleep_hours} onChange={v => { setField('sleep_hours', v); setErrors(e => ({ ...e, sleep_hours: null })); }} placeholder="7.5" unit="hrs" />
            </Field>

            <Field label="Weight" hint="Optional. Logged for trend tracking." error={errors.weight}>
              <NumberInput value={form.weight} onChange={v => { setField('weight', v); setErrors(e => ({ ...e, weight: null })); }} placeholder="165" unit="lbs" />
            </Field>

            {/* Stress */}
            <Field label="Stress level today" hint="How your system feels overall.">
              <div className="flex gap-2 mt-0.5">
                {STRESS_OPTIONS.map(({ value, label, color }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setField('stress_level', form.stress_level === value ? '' : value)}
                    className="flex-1 py-2 rounded font-jost text-xs tracking-wider uppercase transition-all"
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
            </Field>
          </div>
        </div>

        {/* Notes */}
        <Field label="Notes (optional)" hint="Meals, sleep quality, training, supplements, or anything shaping today.">
          <textarea
            value={form.notes}
            onChange={e => setField('notes', e.target.value)}
            rows={3}
            placeholder="e.g. Poor sleep, skipped breakfast, high training day, started T3..."
            className="w-full rounded px-4 py-3 font-jost text-sm outline-none resize-none"
            style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
            onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
            onBlur={e => e.target.style.borderColor = 'var(--line)'}
          />
        </Field>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full py-3 rounded font-jost text-sm tracking-widest uppercase transition-all"
          style={{
            backgroundColor: 'rgba(200,132,26,0.18)',
            color: '#E4A83C',
            border: '1px solid rgba(200,132,26,0.35)',
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.28)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.18)'}
        >
          {mutation.isPending ? 'Saving…' : "Lock in today's readings"}
        </button>
      </form>
    </div>
  );
}