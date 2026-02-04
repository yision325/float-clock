export interface Task {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface TimeRecord {
  id: string;
  taskId: string;
  startTime: number;
  endTime: number;
  duration: number;
}

export interface TimerState {
  isRunning: boolean;
  currentTaskId: string | null;
  startTime: number | null;
  elapsedTime: number;
}

export type ViewMode = 'day' | 'week' | 'month' | 'year';

export interface DailyStats {
  date: string;
  totalDuration: number;
  taskDurations: Record<string, number>;
}
