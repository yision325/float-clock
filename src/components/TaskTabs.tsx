import { useState } from 'react';
import type { Task } from '../types';

interface TaskTabsProps {
  tasks: Task[];
  currentTaskId: string | null;
  onSwitchTask: (id: string) => void;
  onAddTask: (name: string) => void;
  onDeleteTask: (id: string) => void;
}

export function TaskTabs({
  tasks,
  currentTaskId,
  onSwitchTask,
  onAddTask,
  onDeleteTask
}: TaskTabsProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');

  const handleAdd = () => {
    if (newTaskName.trim()) {
      onAddTask(newTaskName.trim());
      setNewTaskName('');
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setNewTaskName('');
    }
  };

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2">
      {tasks.map(task => (
        <div
          key={task.id}
          className={`flex-shrink-0 group flex items-center gap-1 px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
            currentTaskId === task.id
              ? 'bg-white/20'
              : 'bg-white/5 hover:bg-white/10'
          }`}
          onClick={() => onSwitchTask(task.id)}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: task.color }}
          />
          <span className="text-xs text-white/90 whitespace-nowrap max-w-[80px] truncate">
            {task.name}
          </span>
          {tasks.length > 1 && (
            <button
              className="opacity-0 group-hover:opacity-100 ml-1 text-white/50 hover:text-white/90 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteTask(task.id);
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}

      {isAdding ? (
        <input
          type="text"
          value={newTaskName}
          onChange={(e) => setNewTaskName(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleAdd}
          placeholder="任务名"
          className="flex-shrink-0 w-20 px-2 py-1 text-xs bg-white/10 rounded-lg text-white placeholder-white/40 outline-none border border-white/20"
          autoFocus
        />
      ) : (
        <button
          className="flex-shrink-0 px-2 py-1.5 text-xs text-white/50 hover:text-white/90 hover:bg-white/10 rounded-lg transition-all"
          onClick={() => setIsAdding(true)}
        >
          +
        </button>
      )}
    </div>
  );
}
