import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

function CountUp({ value, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10) || 0;
    const duration = 1000;
    const step = Math.ceil(end / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(start);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{count}{suffix}</>;
}

export default function StatCard({ icon: Icon, label, value, suffix = '', highlight = false, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card flex items-center gap-4 ${highlight ? 'ring-1 ring-accent/30' : ''} ${className}`}
    >
      <div className={`p-3 rounded-xl ${highlight ? 'bg-accent/20' : 'bg-secondary'}`}>
        <Icon size={22} className={highlight ? 'text-accent-light animate-fire-flicker' : 'text-accent'} />
      </div>
      <div>
        <p className="text-2xl font-bold">
          <CountUp value={value} suffix={suffix} />
        </p>
        <p className="text-sm text-text-secondary">{label}</p>
      </div>
    </motion.div>
  );
}
