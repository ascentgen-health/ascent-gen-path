import { Thermometer, Activity } from 'lucide-react';

export default function AGLogo({ size = 36, className = '' }) {
  return (
    <div className={className} style={{ position: 'relative', width: size, height: size }}>
      {/* Rhythm: Activity icon centered behind, slightly dimmed */}
      <Activity
        size={size}
        color="#C9973C"
        style={{ position: 'absolute', inset: 0, opacity: 0.3 }}
      />
      {/* Heat: Thermometer icon on top */}
      <Thermometer
        size={size}
        color="#C9973C"
        style={{ position: 'absolute', inset: 0 }}
      />
    </div>
  );
}