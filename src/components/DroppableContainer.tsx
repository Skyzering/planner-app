import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task } from '../types';
import { TaskItem } from './TaskItem';

interface DroppableContainerProps {
  id: string;
  items: Task[];
  title?: string;
  onEditTask?: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
  className?: string;
  style?: React.CSSProperties;
  startHour?: number;
  startMinute?: number;
  isToday?: boolean;
  rightNowMinutes?: number;
}

export const DroppableContainer: React.FC<DroppableContainerProps> = ({
  id,
  items,
  title,
  onEditTask,
  onToggleComplete,
  className = '',
  style = {},
  startHour = 8,
  startMinute = 0,
  isToday = false,
  rightNowMinutes = -1
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { type: 'Container' }
  });

  const formatTime = (totalMinutes: number) => {
    const h = Math.floor(totalMinutes / 60) % 24;
    const m = totalMinutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  let currentMinutes = startHour * 60 + startMinute;

  return (
    <div
      ref={setNodeRef}
      className={`glass-panel ${className}`}
      style={{
        padding: '12px 6px',
        backgroundColor: isOver ? 'rgba(255, 255, 255, 0.05)' : 'var(--mantle)',
        transition: 'background-color 0.2s',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px', // Standard gap for pills
        minHeight: '300px',
        width: '100%',
        minWidth: '150px',
        ...style
      }}
    >
      {title && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '16px', gap: '8px' }}>
          <h3 style={{ color: 'var(--text-light)', fontSize: '1.1rem', margin: 0, fontWeight: 300, opacity: 0.8, letterSpacing: '0.05em' }}>
            {title}
          </h3>
        </div>
      )}

      <div style={{ flex: 1, padding: '0 4px', display: 'flex', flexDirection: 'column' }}>
        <SortableContext id={id} items={items.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {items.map((task) => {
            if (task.startTime) {
              const parts = task.startTime.split(':');
              if (parts.length === 2) {
                const h = parseInt(parts[0], 10);
                const m = parseInt(parts[1], 10);
                if (!isNaN(h) && !isNaN(m)) {
                  currentMinutes = h * 60 + m;
                }
              }
            }

            const duration = Number(task.durationMinutes) || 60; // Fallback to 60 for old cached tasks
            const startStr = formatTime(currentMinutes);
            const endStr = formatTime(currentMinutes + duration);
            
            const isLiveNow = isToday && rightNowMinutes >= currentMinutes && rightNowMinutes < (currentMinutes + duration);
            currentMinutes += duration;
            
            const timeRange = id === 'col-backlog' ? undefined : `${startStr} - ${endStr}`;

            return (
              <TaskItem 
                key={task.id} 
                task={task} 
                computedTimeRange={timeRange}
                onEdit={onEditTask} 
                onToggleComplete={onToggleComplete}
                isLiveNow={isLiveNow}
              />
            );
          })}
        </SortableContext>
        {items.length === 0 && (
          <div style={{ flex: 1, border: '1px dashed rgba(255,255,255,0.05)', borderRadius: '12px', margin: '4px', minHeight: '60px' }} />
        )}
      </div>
    </div>
  );
};
