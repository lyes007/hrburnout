interface RiskBadgeProps {
  burnRate: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function RiskBadge({ burnRate, size = 'md' }: RiskBadgeProps) {
  const getRiskLevel = (rate: number) => {
    if (rate < 0.33) return { level: 'Low', color: 'bg-green-500', textColor: 'text-green-700' };
    if (rate < 0.7) return { level: 'Moderate', color: 'bg-yellow-500', textColor: 'text-yellow-700' };
    return { level: 'High', color: 'bg-red-500', textColor: 'text-red-700' };
  };

  const risk = getRiskLevel(burnRate);
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${risk.color} ${risk.textColor} ${sizeClasses[size]}`}
    >
      {risk.level}
    </span>
  );
}

