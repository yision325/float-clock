import { format, startOfDay, startOfWeek, startOfMonth, startOfYear, endOfDay, endOfWeek, endOfMonth, endOfYear } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { TimeRecord, Task, ViewMode, DailyStats } from '../types';

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDurationShort(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function getTimeRange(mode: ViewMode, date: Date = new Date()): { start: number; end: number } {
  switch (mode) {
    case 'day':
      return {
        start: startOfDay(date).getTime(),
        end: endOfDay(date).getTime()
      };
    case 'week':
      return {
        start: startOfWeek(date, { locale: zhCN }).getTime(),
        end: endOfWeek(date, { locale: zhCN }).getTime()
      };
    case 'month':
      return {
        start: startOfMonth(date).getTime(),
        end: endOfMonth(date).getTime()
      };
    case 'year':
      return {
        start: startOfYear(date).getTime(),
        end: endOfYear(date).getTime()
      };
  }
}

export function calculateStats(records: TimeRecord[], tasks: Task[]): DailyStats[] {
  const statsMap = new Map<string, { total: number; taskDurations: Record<string, number> }>();

  for (const record of records) {
    const date = format(record.startTime, 'yyyy-MM-dd');
    const existing = statsMap.get(date) || { total: 0, taskDurations: {} };

    existing.total += record.duration;
    existing.taskDurations[record.taskId] = (existing.taskDurations[record.taskId] || 0) + record.duration;

    statsMap.set(date, existing);
  }

  return Array.from(statsMap.entries()).map(([date, data]) => ({
    date,
    totalDuration: data.total,
    taskDurations: data.taskDurations
  })).sort((a, b) => a.date.localeCompare(b.date));
}

export function generateCSV(records: TimeRecord[], tasks: Task[]): string {
  const headers = ['日期', '任务', '开始时间', '结束时间', '时长(秒)', '时长(可读)'];
  const rows = records.map(record => {
    const task = tasks.find(t => t.id === record.taskId);
    return [
      format(record.startTime, 'yyyy-MM-dd'),
      task?.name || '未知任务',
      format(record.startTime, 'HH:mm:ss'),
      format(record.endTime, 'HH:mm:ss'),
      Math.floor(record.duration / 1000),
      formatDuration(record.duration)
    ];
  });

  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

export function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#f59e0b', // amber
  '#84cc16', // lime
  '#10b981', // emerald
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#d946ef', // fuchsia
  '#f43f5e', // rose
];

export function getRandomColor(): string {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}
