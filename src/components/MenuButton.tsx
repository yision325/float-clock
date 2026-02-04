import { useState } from 'react';

interface MenuButtonProps {
  opacity: number;
  onOpacityChange: (opacity: number) => void;
  onShowStats: () => void;
}

export function MenuButton({
  opacity,
  onOpacityChange,
  onShowStats
}: MenuButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative mt-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <label className="text-xs text-white/40">透明度</label>
        <input
          type="range"
          min="0.3"
          max="1"
          step="0.1"
          value={opacity}
          onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
          className="w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      <button
        className="text-white/50 hover:text-white/90 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="1" />
          <circle cx="19" cy="12" r="1" />
          <circle cx="5" cy="12" r="1" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 bottom-full mb-2 bg-black/80 backdrop-blur-sm rounded-lg py-1 min-w-[120px] shadow-xl">
          <button
            className="w-full px-3 py-2 text-left text-xs text-white/80 hover:bg-white/10 transition-colors"
            onClick={() => {
              onShowStats();
              setIsOpen(false);
            }}
          >
            统计报表
          </button>
          <div className="h-px bg-white/10 my-1" />
          <button
            className="w-full px-3 py-2 text-left text-xs text-white/50 hover:text-white/80 hover:bg-white/10 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            关闭菜单
          </button>
        </div>
      )}
    </div>
  );
}
