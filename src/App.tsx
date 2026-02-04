import { useState, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Task, TimeRecord, TimerState } from './types';
import { storage } from './utils/storage';
import { formatDuration, getRandomColor } from './utils/helpers';
import { TaskTabs } from './components/TaskTabs';
import { TimerDisplay } from './components/TimerDisplay';
import { StatsPanel } from './components/StatsPanel';
import { MenuButton } from './components/MenuButton';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [opacity, setOpacity] = useState(0.9);
  const [startTime, setStartTime] = useState<number | null>(null);

  const timerRef = useRef<number | null>(null);
  const currentRecordRef = useRef<TimeRecord | null>(null);

  // Initialize storage and load tasks
  useEffect(() => {
    storage.init().then(() => {
      storage.getTasks().then(loadedTasks => {
        if (loadedTasks.length === 0) {
          // Create default task
          const defaultTask: Task = {
            id: uuidv4(),
            name: '默认任务',
            color: '#3b82f6',
            createdAt: Date.now()
          };
          storage.addTask(defaultTask).then(() => {
            setTasks([defaultTask]);
            setCurrentTaskId(defaultTask.id);
          });
        } else {
          setTasks(loadedTasks);
          setCurrentTaskId(loadedTasks[0].id);
        }
      });
    });
  }, []);

  // Timer logic
  useEffect(() => {
    if (isRunning) {
      const start = Date.now() - elapsedTime;
      setStartTime(start);

      timerRef.current = window.setInterval(() => {
        setElapsedTime(Date.now() - start);
      }, 100);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning]);

  const toggleTimer = useCallback(() => {
    if (!currentTaskId) return;

    if (isRunning) {
      // Stop timer and save record
      const endTime = Date.now();
      const record: TimeRecord = {
        id: uuidv4(),
        taskId: currentTaskId,
        startTime: startTime || endTime - elapsedTime,
        endTime,
        duration: elapsedTime
      };

      storage.addRecord(record);
      setIsRunning(false);
      setElapsedTime(0);
      setStartTime(null);
    } else {
      // Start timer
      setIsRunning(true);
    }
  }, [isRunning, currentTaskId, elapsedTime, startTime]);

  const addTask = useCallback((name: string) => {
    const newTask: Task = {
      id: uuidv4(),
      name,
      color: getRandomColor(),
      createdAt: Date.now()
    };

    storage.addTask(newTask).then(() => {
      setTasks(prev => [...prev, newTask]);
      setCurrentTaskId(newTask.id);
      // Auto pause current timer when switching
      if (isRunning) {
        toggleTimer();
      }
    });
  }, [isRunning, toggleTimer]);

  const deleteTask = useCallback((id: string) => {
    if (tasks.length <= 1) {
      alert('至少保留一个任务');
      return;
    }

    storage.deleteTask(id).then(() => {
      setTasks(prev => prev.filter(t => t.id !== id));
      if (currentTaskId === id) {
        const remaining = tasks.filter(t => t.id !== id);
        setCurrentTaskId(remaining[0]?.id || null);
      }
    });
  }, [tasks, currentTaskId]);

  const switchTask = useCallback((id: string) => {
    if (id === currentTaskId) return;

    // Save current record if running
    if (isRunning && currentTaskId && startTime) {
      const endTime = Date.now();
      const record: TimeRecord = {
        id: uuidv4(),
        taskId: currentTaskId,
        startTime,
        endTime,
        duration: elapsedTime
      };
      storage.addRecord(record);
    }

    setCurrentTaskId(id);
    setIsRunning(false);
    setElapsedTime(0);
    setStartTime(null);
  }, [isRunning, currentTaskId, startTime, elapsedTime]);

  const currentTask = tasks.find(t => t.id === currentTaskId);

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ opacity }}
    >
      <div className="glass-panel rounded-2xl p-4 w-80 no-drag">
        {/* Task Tabs */}
        <TaskTabs
          tasks={tasks}
          currentTaskId={currentTaskId}
          onSwitchTask={switchTask}
          onAddTask={addTask}
          onDeleteTask={deleteTask}
        />

        {/* Timer Display */}
        <div className="mt-4">
          <TimerDisplay
            elapsedTime={elapsedTime}
            isRunning={isRunning}
            taskColor={currentTask?.color || '#3b82f6'}
            onToggle={toggleTimer}
          />
        </div>

        {/* Today's Total */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-400">双击时间开始/暂停</p>
        </div>

        {/* Menu & Controls */}
        <MenuButton
          opacity={opacity}
          onOpacityChange={setOpacity}
          onShowStats={() => setShowStats(true)}
        />
      </div>

      {/* Stats Panel */}
      {showStats && (
        <StatsPanel
          tasks={tasks}
          onClose={() => setShowStats(false)}
        />
      )}
    </div>
  );
}

export default App;
