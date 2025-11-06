import { cn } from '@/lib/utils';

interface ProgressBarProps {
  progress: number; // 0-100
  className?: string;
  color?: 'primary' | 'secondary' | 'warning' | 'error' | 'success';
  showLabel?: boolean;
  height?: 'sm' | 'md' | 'lg';
}

export function ProgressBar({
  progress,
  className,
  color = 'primary',
  showLabel = false,
  height = 'md',
}: ProgressBarProps) {
  const colors = {
    primary: 'bg-[--primary]',
    secondary: 'bg-[--secondary]',
    warning: 'bg-[--warning]',
    error: 'bg-[--error]',
    success: 'bg-[--success]',
  };

  const heights = {
    sm: 'h-2',
    md: 'h-4',
    lg: 'h-6',
  };

  const percentage = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'w-full bg-[--gray-200] rounded-full overflow-hidden',
          heights[height]
        )}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            'h-full transition-all duration-300 ease-out',
            colors[color]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-sm text-[--gray-700] mt-1 text-right">
          {Math.round(percentage)}%
        </p>
      )}
    </div>
  );
}
