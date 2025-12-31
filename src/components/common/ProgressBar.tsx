interface ProgressBarProps {
  progress: number; // 0-100
  showLabel?: boolean;
  size?: 'sm' | 'md';
  color?: 'primary' | 'success' | 'warning' | 'error';
}

export function ProgressBar({
  progress,
  showLabel = false,
  size = 'md',
  color = 'primary',
}: ProgressBarProps) {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
  };

  const colors = {
    primary: 'bg-accent-primary',
    success: 'bg-accent-success',
    warning: 'bg-accent-warning',
    error: 'bg-accent-error',
  };

  return (
    <div className="w-full">
      <div className={`w-full bg-dark-border rounded-full overflow-hidden ${sizes[size]}`}>
        <div
          className={`${sizes[size]} ${colors[color]} rounded-full transition-all duration-300 animate-progress`}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-sm text-gray-400 text-right">
          {Math.round(clampedProgress)}%
        </div>
      )}
    </div>
  );
}

// 과목별 통계용 막대
interface SubjectBarProps {
  label: string;
  value: number;
  max: number;
  showPercentage?: boolean;
}

export function SubjectBar({ label, value, max, showPercentage = true }: SubjectBarProps) {
  const percentage = max > 0 ? (value / max) * 100 : 0;

  const getColor = () => {
    if (percentage >= 80) return 'bg-accent-success';
    if (percentage >= 60) return 'bg-accent-primary';
    if (percentage >= 40) return 'bg-accent-warning';
    return 'bg-accent-error';
  };

  return (
    <div className="flex items-center gap-3">
      <span className="w-20 text-sm text-gray-400 truncate">{label}</span>
      <div className="flex-1 h-2 bg-dark-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${getColor()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showPercentage && (
        <span className="w-12 text-sm text-right text-gray-400">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}
