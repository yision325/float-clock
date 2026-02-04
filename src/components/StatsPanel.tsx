import { useState, useEffect } from 'react';
import type { Task, ViewMode } from '../types';
import { storage } from '../utils/storage';
import { formatDuration, formatDurationShort, getTimeRange, calculateStats, generateCSV, downloadFile } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface StatsPanelProps {
  tasks: Task[];
  onClose: () => void;
}

export function StatsPanel({ tasks, onClose }: StatsPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    const { start, end } = getTimeRange(viewMode);
    storage.getRecords(start, end).then(setRecords);
  }, [viewMode]);

  const stats = calculateStats(records, tasks);

  // Prepare chart data
  const chartData = stats.map(s => ({
    date: s.date.slice(5), // MM-DD
    total: Math.floor(s.totalDuration / 1000 / 60), // minutes
    ...Object.fromEntries(
      Object.entries(s.taskDurations).map(([taskId, duration]) => [
        taskId,
        Math.floor(duration / 1000 / 60)
      ])
    )
  }));

  const totalDuration = records.reduce((sum, r) => sum + r.duration, 0);

  // Task distribution for pie chart
  const taskDistribution = tasks.map(task => {
    const taskRecords = records.filter(r => r.taskId === task.id);
    const duration = taskRecords.reduce((sum, r) => sum + r.duration, 0);
    return { name: task.name, value: Math.floor(duration / 1000 / 60), color: task.color };
  }).filter(t => t.value > 0);

  const handleExport = () => {
    const csv = generateCSV(records, tasks);
    const filename = `float-clock-stats-${new Date().toISOString().slice(0, 10)}.csv`;
    downloadFile(csv, filename, 'text/csv');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="glass-panel rounded-2xl p-6 w-[600px] max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">统计报表</h2>
          <button onClick={onClose} className="text-white/50 hover:text-white/90">×</button>
        </div>

        {/* View Mode Tabs */}
        <div className="flex gap-2 mb-6">
          {(['day', 'week', 'month', 'year'] as ViewMode[]).map(mode => (
            <button
              key={mode}
              className={`px-3 py-1.5 text-xs rounded-lg transition-all ${
                viewMode === mode
                  ? 'bg-white/20 text-white'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
              onClick={() => setViewMode(mode)}
            >
              {mode === 'day' && '日'}
              {mode === 'week' && '周'}
              {mode === 'month' && '月'}
              {mode === 'year' && '年'}
            </button>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white/5 rounded-xl p-4 mb-6">
          <div className="text-3xl font-mono font-bold text-white">
            {formatDuration(totalDuration)}
          </div>
          <div className="text-sm text-white/50 mt-1">总时长</div>
        </div>

        {/* Charts */}
        {chartData.length > 0 && (
          <div className="space-y-6">
            {/* Bar Chart */}
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fill: '#888', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#888', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(0,0,0,0.8)',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [`${value} 分钟`, '时长']}
                  />
                  <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            {taskDistribution.length > 0 && (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      dataKey="value"
                    >
                      {taskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                      formatter={(value: number, name: string) => [`${value} 分钟`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {chartData.length === 0 && (
          <div className="text-center py-12 text-white/40">
            暂无数据，开始计时吧！
          </div>
        )}

        {/* Export Button */}
        {records.length > 0 && (
          <button
            className="mt-6 w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm text-white transition-colors"
            onClick={handleExport}
          >
            导出 CSV
          </button>
        )}
      </div>
    </div>
  );
}
