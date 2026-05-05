import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { formatTemp } from '@/lib/gq';
import { format, parseISO } from 'date-fns';
import { Trash2, Pencil, Download, PlusCircle, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import EditReadingModal from '@/components/EditReadingModal';

function exportCSV(readings) {
  const headers = [
    'date',
    'waking_temp_F',
    'postmeal_temp_F',
    'waking_pulse_bpm',
    'postmeal_pulse_bpm',
    'sleep_hours',
    'stress_level',
    'weight_lbs',
    'temp_location',
    'notes',
  ];
  const rows = readings.map(r => [
    r.date,
    r.waking_temp ?? '',
    r.postmeal_temp ?? '',
    r.waking_pulse ?? '',
    r.postmeal_pulse ?? '',
    r.sleep_hours ?? '',
    r.stress_level ?? '',
    r.weight ?? '',
    r.temp_location ?? '',
    (r.notes ?? '').replace(/,/g, ';'),
  ]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ascentgen-readings.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const EMPTY_FORM = {
  date: format(new Date(), 'yyyy-MM-dd'),
  waking_temp: '',
  postmeal_temp: '',
  waking_pulse: '',
  postmeal_pulse: '',
  sleep_hours: '',
  stress_level: '',
  weight: '',
  notes: '',
};

const STRESS_OPTIONS = [
  { value: 'low',      label: 'Low',      color: '#7AAE7A' },
  { value: 'moderate', label: 'Moderate', color: '#E4A83C' },
  { value: 'high',     label: 'High',     color: '#E07070' },
];

const FieldLabel = ({ children }) => (
  <label className="font-jost text-xs tracking-widest uppercase block mb-1" style={{ color: 'var(--text2)' }}>
    {children}
  </label>
);

const NumInput = ({ value, onChange, placeholder, unit }) => (
  <div className="relative">
    <input
      type="number"
      step="0.1"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded px-3 py-2 font-jost text-sm outline-none pr-10"
      style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
      onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
      onBlur={e => e.target.style.borderColor = 'var(--line)'}
    />
    {unit && (
      <span className="absolute right-3 top-1/2 -translate-y-1/2 font-jost text-xs" style={{ color: 'var(--text3)' }}>
        {unit}
      </span>
    )}
  </div>
);

export default function History() {
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [editingReading, setEditingReading] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_FORM);

  const setAddField = (k, v) => setAddForm(f => ({ ...f, [k]: v }));

  const { data: readings = [], isLoading } = useQuery({
    queryKey: ['readings'],
    queryFn: async () => {
      const user = await base44.auth.me();
      if (!user) return [];
      return base44.entities.Reading.filter({ created_by: user.email }, '-date', 120);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Reading.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] });
      setConfirmDelete(null);
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data) => {
      const payload = { ...data };
      ['waking_temp', 'postmeal_temp', 'waking_pulse', 'postmeal_pulse', 'sleep_hours', 'weight'].forEach(k => {
        if (payload[k] !== '' && payload[k] != null) payload[k] = parseFloat(payload[k]);
        else delete payload[k];
      });
      if (!payload.stress_level) delete payload.stress_level;
      if (!payload.notes) delete payload.notes;
      return base44.entities.Reading.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] });
      setAddForm(EMPTY_FORM);
      setShowAddForm(false);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: '#C8841A', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">

      {/* Actions */}
      <div className="flex items-center justify-between mb-4">
        <p className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text3)' }}>
          {readings.length} {readings.length === 1 ? 'entry' : 'entries'}
        </p>
        <div className="flex gap-2">
          {readings.length > 0 && (
            <button
              onClick={() => exportCSV(readings)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded font-jost text-xs tracking-widest uppercase transition-all"
              style={{ backgroundColor: 'rgba(237,228,206,0.06)', color: 'var(--text2)', border: '1px solid var(--line)' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(237,228,206,0.1)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(237,228,206,0.06)'}
            >
              <Download size={12} />
              Export CSV
            </button>
          )}
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded font-jost text-xs tracking-widest uppercase transition-all"
            style={{ backgroundColor: 'rgba(200,132,26,0.12)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.25)' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.2)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.12)'}
          >
            {showAddForm ? <ChevronUp size={12} /> : <PlusCircle size={12} />}
            {showAddForm ? 'Cancel' : 'Add past entry'}
          </button>
        </div>
      </div>

      {/* Add past entry form */}
      {showAddForm && (
        <div className="mb-4 p-5 rounded-lg" style={{ backgroundColor: 'var(--panel)', border: '1px solid rgba(200,132,26,0.2)' }}>
          <p className="font-cinzel text-sm tracking-widest uppercase mb-4" style={{ color: 'var(--text)' }}>
            Add past entry
          </p>
          <div className="space-y-4">
            {/* Date */}
            <div>
              <FieldLabel>Date</FieldLabel>
              <input
                type="date"
                value={addForm.date}
                onChange={e => setAddField('date', e.target.value)}
                className="w-full rounded px-3 py-2 font-jost text-sm outline-none"
                style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
              />
            </div>

            {/* Temp row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Waking temp</FieldLabel>
                <NumInput value={addForm.waking_temp} onChange={v => setAddField('waking_temp', v)} placeholder="97.8" unit="°F" />
              </div>
              <div>
                <FieldLabel>Post-meal temp</FieldLabel>
                <NumInput value={addForm.postmeal_temp} onChange={v => setAddField('postmeal_temp', v)} placeholder="98.6" unit="°F" />
              </div>
            </div>

            {/* Pulse row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Waking pulse</FieldLabel>
                <NumInput value={addForm.waking_pulse} onChange={v => setAddField('waking_pulse', v)} placeholder="72" unit="bpm" />
              </div>
              <div>
                <FieldLabel>Post-meal pulse</FieldLabel>
                <NumInput value={addForm.postmeal_pulse} onChange={v => setAddField('postmeal_pulse', v)} placeholder="82" unit="bpm" />
              </div>
            </div>

            {/* Context row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Sleep</FieldLabel>
                <NumInput value={addForm.sleep_hours} onChange={v => setAddField('sleep_hours', v)} placeholder="7.5" unit="hrs" />
              </div>
              <div>
                <FieldLabel>Weight</FieldLabel>
                <NumInput value={addForm.weight} onChange={v => setAddField('weight', v)} placeholder="175" unit="lbs" />
              </div>
            </div>

            {/* Stress */}
            <div>
              <FieldLabel>Stress level</FieldLabel>
              <div className="flex gap-2">
                {STRESS_OPTIONS.map(({ value, label, color }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAddField('stress_level', addForm.stress_level === value ? '' : value)}
                    className="flex-1 py-2 rounded font-jost text-xs tracking-wider uppercase transition-all"
                    style={{
                      backgroundColor: addForm.stress_level === value ? `${color}22` : 'rgba(237,228,206,0.04)',
                      border: `1px solid ${addForm.stress_level === value ? `${color}66` : 'var(--line)'}`,
                      color: addForm.stress_level === value ? color : 'var(--text3)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <FieldLabel>Notes</FieldLabel>
              <textarea
                value={addForm.notes}
                onChange={e => setAddField('notes', e.target.value)}
                rows={2}
                placeholder="Food, supplements, training, context..."
                className="w-full rounded px-3 py-2 font-jost text-sm outline-none resize-none"
                style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
                onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
                onBlur={e => e.target.style.borderColor = 'var(--line)'}
              />
            </div>

            <button
              onClick={() => addMutation.mutate(addForm)}
              disabled={addMutation.isPending}
              className="w-full py-2.5 rounded font-jost text-sm tracking-widest uppercase transition-all"
              style={{ backgroundColor: 'rgba(200,132,26,0.18)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.35)' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.28)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.18)'}
            >
              {addMutation.isPending ? 'Saving…' : 'Save entry'}
            </button>
          </div>
        </div>
      )}

      {/* Readings list */}
      {readings.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-jost text-sm" style={{ color: 'var(--text3)' }}>No readings yet. Log your first reading to get started.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {readings.map(r => (
            <div
              key={r.id}
              className="px-4 py-3 rounded"
              style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-jost text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--text3)' }}>
                    {format(parseISO(r.date), 'MMM d, yyyy')}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1.5">
                    {[
                      { label: 'Waking Temp',     value: r.waking_temp    ? formatTemp(r.waking_temp)    : null },
                      { label: 'Post-meal Temp',  value: r.postmeal_temp  ? formatTemp(r.postmeal_temp)  : null },
                      { label: 'Waking Pulse',    value: r.waking_pulse   ? `${r.waking_pulse} bpm`      : null },
                      { label: 'Post-meal Pulse', value: r.postmeal_pulse ? `${r.postmeal_pulse} bpm`    : null },
                    ].map(({ label, value }) => value ? (
                      <div key={label}>
                        <div className="font-jost text-xs" style={{ color: 'var(--text3)' }}>{label}</div>
                        <div className="font-cormorant text-base" style={{ color: 'var(--text)' }}>{value}</div>
                      </div>
                    ) : null)}
                  </div>
                  {/* Context row */}
                  {(r.sleep_hours || r.stress_level || r.weight) && (
                    <div className="flex gap-3 mt-2 flex-wrap">
                      {r.sleep_hours && (
                        <span className="font-jost text-xs" style={{ color: 'var(--text3)' }}>
                          Sleep {r.sleep_hours}h
                        </span>
                      )}
                      {r.weight && (
                        <span className="font-jost text-xs" style={{ color: 'var(--text3)' }}>
                          {r.weight} lbs
                        </span>
                      )}
                      {r.stress_level && (
                        <span
                          className="font-jost text-xs capitalize px-1.5 py-0.5 rounded"
                          style={{
                            color: r.stress_level === 'high' ? '#E07070' : r.stress_level === 'moderate' ? '#E4A83C' : '#7AAE7A',
                            backgroundColor: r.stress_level === 'high' ? 'rgba(224,112,112,0.12)' : r.stress_level === 'moderate' ? 'rgba(228,168,60,0.12)' : 'rgba(122,174,122,0.12)',
                          }}
                        >
                          {r.stress_level} stress
                        </span>
                      )}
                    </div>
                  )}
                  {r.notes && (
                    <p className="font-jost text-xs mt-2 leading-relaxed" style={{ color: 'var(--text2)' }}>
                      {r.notes}
                    </p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => setEditingReading(r)}
                    className="p-1.5 rounded transition-all"
                    style={{ color: 'var(--text3)' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#E4A83C'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text3)'}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => setConfirmDelete(r.id)}
                    className="p-1.5 rounded transition-all"
                    style={{ color: 'var(--text3)' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#E07070'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text3)'}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Delete confirm */}
              {confirmDelete === r.id && (
                <div className="mt-3 pt-3 flex gap-2 items-center" style={{ borderTop: '1px solid var(--line)' }}>
                  <p className="font-jost text-xs flex-1" style={{ color: 'var(--text2)' }}>Delete this entry?</p>
                  <button
                    onClick={() => deleteMutation.mutate(r.id)}
                    disabled={deleteMutation.isPending}
                    className="px-3 py-1 rounded font-jost text-xs tracking-widest uppercase"
                    style={{ backgroundColor: 'rgba(224,112,112,0.15)', color: '#E07070', border: '1px solid rgba(224,112,112,0.3)' }}
                  >
                    {deleteMutation.isPending ? '…' : 'Delete'}
                  </button>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="px-3 py-1 rounded font-jost text-xs tracking-widest uppercase"
                    style={{ color: 'var(--text3)', border: '1px solid var(--line)' }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {editingReading && (
        <EditReadingModal
          reading={editingReading}
          onClose={() => setEditingReading(null)}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ['readings'] });
            setEditingReading(null);
          }}
        />
      )}
    </div>
  );
}