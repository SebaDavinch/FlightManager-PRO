import { useDrop } from 'react-dnd';
import { DraggableFlightBlock } from './DraggableFlightBlock';
import { useCallback, memo } from 'react';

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

interface DroppableTimelineDayProps {
  day: string;
  dayIndex: number;
  blocks: FlightBlock[];
  hours: number[];
  pixelsPerHour: number;
  onDrop: (block: FlightBlock, newDay: number, event: any) => void;
  onClick: (dayIndex: number, event: React.MouseEvent<HTMLDivElement>) => void;
  onDelete: (id: string) => void;
  getBlockStyle: (block: FlightBlock, dayIndex: number) => { top: string; height: string; background: string } | null;
  minutesToTime: (minutes: number) => string;
}

const ITEM_TYPE = 'FLIGHT_BLOCK';

export const DroppableTimelineDay = memo(function DroppableTimelineDay({
  day,
  dayIndex,
  blocks,
  hours,
  pixelsPerHour,
  onDrop,
  onClick,
  onDelete,
  getBlockStyle,
  minutesToTime,
}: DroppableTimelineDayProps) {
  // Мемоизируем drop handler
  const handleDropCallback = useCallback((item: FlightBlock, monitor: any) => {
    const clientOffset = monitor.getClientOffset();
    const dropRef = document.querySelector(`[data-day="${dayIndex}"]`);
    
    if (clientOffset && dropRef) {
      const rect = dropRef.getBoundingClientRect();
      const relativeOffset = {
        x: clientOffset.x - rect.left,
        y: clientOffset.y - rect.top,
      };
      onDrop(item, dayIndex, relativeOffset);
    }
  }, [dayIndex, onDrop]);

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: ITEM_TYPE,
    drop: handleDropCallback,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
    // Оптимизация: не пересоздаём drop target при изменении blocks
  }), [handleDropCallback]);

  return (
    <div
      ref={drop}
      data-day={dayIndex}
      className={`relative col-span-24 border border-[#1a1f2e] rounded-lg bg-[#0a0e1a] cursor-pointer hover:bg-[#0f1420] transition-colors ${
        isOver ? 'bg-cyan-500/10 border-cyan-500/50' : ''
      }`}
      style={{ height: `80px` }} // Уменьшена высота для адаптивности
      onClick={(e) => onClick(dayIndex, e)}
    >
      {/* Time of Day Background Gradient */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {/* Night (0-6) */}
        <div className="absolute h-full bg-gradient-to-r from-blue-900/30 to-transparent" style={{ left: 0, width: '25%' }} />
        {/* Morning (6-12) */}
        <div className="absolute h-full bg-gradient-to-r from-amber-500/20 via-yellow-400/20 to-transparent" style={{ left: '25%', width: '25%' }} />
        {/* Afternoon (12-18) */}
        <div className="absolute h-full bg-gradient-to-r from-orange-400/20 to-transparent" style={{ left: '50%', width: '25%' }} />
        {/* Evening (18-24) */}
        <div className="absolute h-full bg-gradient-to-r from-purple-800/30 to-blue-900/30" style={{ left: '75%', width: '25%' }} />
      </div>

      {/* Hour Lines (vertical dividers) */}
      {hours.map((hour) => (
        <div
          key={hour}
          className={`absolute h-full border-l pointer-events-none ${
            hour % 6 === 0 ? 'border-[#1a1f2e]' : 'border-[#1a1f2e]/30'
          }`}
          style={{ left: `${(hour / 24) * 100}%` }}
        />
      ))}

      {/* Flight Blocks (horizontal positioning) */}
      {blocks.map((block) => {
        const left = (block.startTime / (24 * 60)) * 100;
        const totalDuration = block.flightDuration + block.turnaroundTime;
        const width = (totalDuration / (24 * 60)) * 100;

        return (
          <div
            key={block.id}
            className="absolute top-1 bottom-1"
            style={{
              left: `${left}%`,
              width: `${width}%`,
            }}
          >
            <DraggableFlightBlock
              block={block}
              style={{
                top: '0',
                height: '100%',
                background: `linear-gradient(135deg, ${block.color}dd, ${block.color}99)`,
              }}
              onDelete={onDelete}
              minutesToTime={minutesToTime}
            />
          </div>
        );
      })}
    </div>
  );
});