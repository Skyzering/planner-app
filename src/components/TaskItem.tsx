import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CATEGORIES } from '../types';
import type { Task } from '../types';

interface TaskItemProps {
  task: Task;
  computedTimeRange?: string;
  onEdit?: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
  isLiveNow?: boolean; // For phase 3
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, computedTimeRange, onEdit, onToggleComplete, isLiveNow }) => {
  const { categoryId, completed } = task;
  const category = CATEGORIES[categoryId];

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { type: 'Task', task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : completed ? 0.4 : 1,
    backgroundColor: category?.colorVar || 'var(--surface1)',
    filter: completed ? 'grayscale(0.5)' : 'none',
  };

  return (
    <div
      ref={setNodeRef}
      className={`pill-card ${isDragging ? 'shadow-lg z-50 ring-2 ring-white' : ''} ${isLiveNow ? 'live-pulse' : ''}`}
      style={{
        ...style,
        '--glow-color': category?.colorVar, // For CSS hover box-shadow
        marginBottom: '6px',
        display: 'flex',
        alignItems: 'center',
        padding: '10px 16px',
        position: 'relative',
        textDecoration: completed ? 'line-through' : 'none',
        boxShadow: isLiveNow ? `0 0 15px ${category?.colorVar}` : undefined
      } as React.CSSProperties}
      onContextMenu={(e) => {
        // Right click to edit/delete to keep UI clean, or use hold
        e.preventDefault();
        if (onEdit) onEdit(task);
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        if (onToggleComplete) onToggleComplete(task);
      }}
      {...attributes} 
      {...listeners}
    >
      <div style={{ flex: 1, cursor: 'grab', userSelect: 'none' }}>
        <span style={{ display: 'block', fontWeight: 800, fontSize: '0.9rem', color: completed ? 'rgba(0,0,0,0.5)' : (category?.textColor || '#111') }}>
          {task.content}
        </span>
        {computedTimeRange && (
          <span className="font-mono" style={{ display: 'block', fontWeight: 600, fontSize: '0.7rem', color: completed ? 'rgba(0,0,0,0.4)' : (category?.textColor ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)'), marginTop: '-2px' }}>
            {computedTimeRange}
          </span>
        )}
      </div>
    </div>
  );
};
