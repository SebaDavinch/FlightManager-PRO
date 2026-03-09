import { useDrag } from 'react-dnd';
import { Trash2, Plane, ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { getEmptyImage } from 'react-dnd-html5-backend';

interface FlightBlock {
  id: string;
  from: string;
  to: string;
  day: number;
  startTime: number;
  flightDuration: number;
  turnaroundTime: number;
  color: string;
  isRepositionFlight?: boolean; // ✈️ Перегоночный рейс
}

interface DraggableFlightBlockProps {
  block: FlightBlock;
  style: { top: string; height: string; background: string };
  onDelete: (id: string) => void;
  minutesToTime: (minutes: number) => string;
}

const ITEM_TYPE = 'FLIGHT_BLOCK';

export function DraggableFlightBlock({ block, style, onDelete, minutesToTime }: DraggableFlightBlockProps) {
  const [{ isDragging }, drag, preview] = useDrag(() => ({
    type: ITEM_TYPE,
    item: () => {
      // Возвращаем функцию, которая вызывается один раз при начале драга
      return { ...block };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    // Оптимизация: сравниваем только id блока
    end: (item, monitor) => {
      if (!monitor.didDrop()) {
        // Drag был оменён, можно выполнить rollback если нужно
      }
    },
  }), [block.id, block.from, block.to, block.day, block.startTime]); // Минимальные зависимости

  // Используем пустое изображение для preview чтобы избежать двойного отображения
  useEffect(() => {
    preview(getEmptyImage(), { captureDraggingState: true });
  }, [preview]);

  const departureTime = minutesToTime(block.startTime);
  const arrivalTime = minutesToTime(block.startTime + block.flightDuration);
  const readyTime = minutesToTime(block.startTime + block.flightDuration + block.turnaroundTime);

  return (
    <div
      ref={drag}
      className="absolute w-full h-full rounded-lg border-2 border-white/20 p-1.5 md:p-2 group hover:border-white/40 transition-all cursor-move overflow-hidden hover:shadow-lg"
      style={{
        ...style,
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      {/* Route Header */}
      <div className="flex items-center justify-between mb-0.5 md:mb-1">
        <div className="flex items-center gap-1 md:gap-1.5">
          <Plane className="w-3 h-3 md:w-3.5 md:h-3.5 text-white flex-shrink-0" />
          <span className="text-[10px] md:text-sm font-bold text-white truncate">
            {block.from} → {block.to}
          </span>
          {/* Ferry Flight Badge */}
          {block.isRepositionFlight && (
            <span className="px-1 py-0.5 bg-yellow-500/30 border border-yellow-400/50 rounded text-[8px] md:text-[10px] font-bold text-yellow-200 flex-shrink-0">
              FERRY
            </span>
          )}
        </div>
        
        {/* Delete Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(block.id);
          }}
          className="w-4 h-4 md:w-5 md:h-5 bg-red-500/80 hover:bg-red-500 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
        >
          <Trash2 className="w-2.5 h-2.5 md:w-3 md:h-3 text-white" />
        </button>
      </div>

      {/* Flight Timeline - более компактный на маленьких экранах */}
      <div className="space-y-0.5 md:space-y-1">
        {/* Departure */}
        <div className="flex items-center gap-1 md:gap-2 text-[9px] md:text-xs">
          <div className="flex items-center gap-0.5 md:gap-1 flex-1">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-white/60 flex-shrink-0" />
            <span className="text-white/90 font-medium">DEP:</span>
            <span className="text-white font-bold">{departureTime}</span>
          </div>
        </div>

        {/* Arrival */}
        <div className="flex items-center gap-1 md:gap-2 text-[9px] md:text-xs">
          <div className="flex items-center gap-0.5 md:gap-1 flex-1">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-white/60 flex-shrink-0" />
            <span className="text-white/90 font-medium">ARR:</span>
            <span className="text-white font-bold">{arrivalTime}</span>
            <span className="text-white/60 hidden md:inline">({block.flightDuration}min)</span>
          </div>
        </div>

        {/* Turnaround */}
        <div className="flex items-center gap-1 md:gap-2 text-[9px] md:text-xs border-t border-white/10 pt-0.5 md:pt-1 mt-0.5 md:mt-1">
          <div className="flex items-center gap-0.5 md:gap-1 flex-1">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-amber-400/80 flex-shrink-0" />
            <span className="text-white/70 font-medium">T/A:</span>
            <span className="text-amber-200 font-bold">{block.turnaroundTime}min</span>
            <ArrowRight className="w-2.5 h-2.5 md:w-3 md:h-3 text-white/40 hidden md:inline" />
            <span className="text-white/70 hidden md:inline">{readyTime}</span>
          </div>
        </div>
      </div>
    </div>
  );
}