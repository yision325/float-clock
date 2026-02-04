import { formatDuration } from '../utils/helpers';

interface TimerDisplayProps {
  elapsedTime: number;
  isRunning: boolean;
  taskColor: string;
  onToggle: () => void;
}

export function TimerDisplay({
  elapsedTime,
  isRunning,
  taskColor,
  onToggle
}: TimerDisplayProps) {
  return (
    <div
      className="text-center cursor-pointer select-none"
      onDoubleClick={onToggle}
    >
      <div
        className="text-5xl font-mono font-bold timer-display transition-colors duration-300"
        style={{
          color: isRunning ? taskColor : 'rgba(255, 255, 255, 0.8)',
          textShadow: isRunning ? `0 0 20px ${taskColor}40` : 'none'
        }}
      >
        {formatDuration(elapsedTime)}
      </div>

      <div className="mt-2 flex items-center justify-center gap-2">
        <div
          className={`w-2 h-2 rounded-full transition-all ${
            isRunning ? 'animate-pulse' : ''
          }`}
          style={{ backgroundColor: isRunning ? taskColor : '#666' }}
        />
        <span className="text-xs text-white/50">
          {isRunning ? '计时中' : '已暂停'}
        </span>
      </div>
    </div>
  );
}
