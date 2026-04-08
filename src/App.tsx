import { useState, useEffect } from 'react';
import {
  DndContext, DragOverlay, closestCorners,
  KeyboardSensor, PointerSensor, useSensor, useSensors
} from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { INITIAL_DATA } from './types';
import type { PlannerData, Task } from './types';
import { DroppableContainer } from './components/DroppableContainer';
import { TaskItem } from './components/TaskItem';
import { TaskModal } from './components/TaskModal';

const STORAGE_KEY = 'planner_app_v2';

export default function App() {
  const [data, setData] = useState<PlannerData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [addingToColId, setAddingToColId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const getContainerForTask = (taskId: string) => {
    for (const col of Object.values(data.columns)) {
      if (col.taskIds.includes(taskId)) return col.id;
    }
    return null;
  };

  const onDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = data.tasks[active.id as string];
    setActiveTask(task || null);
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = getContainerForTask(activeId);
    const overContainer = over.data.current?.type === 'Container' ? overId : getContainerForTask(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setData(prev => {
      const activeItems = [...prev.columns[activeContainer].taskIds];
      const overItems = [...prev.columns[overContainer].taskIds];
      
      const activeIndex = activeItems.indexOf(activeId);
      const overIndex = over.data.current?.type === 'Container' ? overItems.length : overItems.indexOf(overId);

      activeItems.splice(activeIndex, 1);
      overItems.splice(overIndex >= 0 ? overIndex : overItems.length, 0, activeId);

      return {
        ...prev,
        columns: {
          ...prev.columns,
          [activeContainer]: { ...prev.columns[activeContainer], taskIds: activeItems },
          [overContainer]: { ...prev.columns[overContainer], taskIds: overItems }
        }
      };
    });
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = getContainerForTask(activeId);
    if (!activeContainer) return;

    const overContainer = over.data.current?.type === 'Container' ? overId : getContainerForTask(overId);

    if (activeContainer === overContainer) {
      const items = data.columns[activeContainer].taskIds;
      const activeIndex = items.indexOf(activeId);
      const overIndex = items.indexOf(overId);

      if (activeIndex !== overIndex) {
        setData(prev => {
          const newItems = arrayMove(items, activeIndex, overIndex);
          return {
            ...prev,
            columns: {
              ...prev.columns,
              [activeContainer]: { ...prev.columns[activeContainer], taskIds: newItems }
            }
          };
        });
      }
    }
  };

  const handleSaveTask = (taskData: Partial<Task>) => {
    if (editingTask) {
      setData(prev => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [editingTask.id]: { ...prev.tasks[editingTask.id], ...taskData } as Task
        }
      }));
    } else {
      const newId = `task-${Date.now()}`;
      const newTask: Task = { id: newId, content: taskData.content!, categoryId: taskData.categoryId!, durationMinutes: taskData.durationMinutes || 60 };
      
      setData(prev => {
        const targetColId = addingToColId || 'col-backlog';
        return {
          ...prev,
          tasks: { ...prev.tasks, [newId]: newTask },
          columns: {
            ...prev.columns,
            [targetColId]: {
              ...prev.columns[targetColId],
              taskIds: [...prev.columns[targetColId].taskIds, newId]
            }
          }
        };
      });
    }
  };


  const handleDeleteEvent = (eventId: string) => {
    if (window.confirm('Certeza que deseja remover este evento?')) {
      setData(prev => ({ ...prev, events: prev.events.filter(e => e.id !== eventId) }));
    }
  };

  const handleDeleteTask = (taskId: string) => {
    setData(prev => {
      const container = getContainerForTask(taskId);
      if (!container) return prev;
      
      const newTasks = { ...prev.tasks };
      delete newTasks[taskId];

      return {
        ...prev,
        tasks: newTasks,
        columns: {
          ...prev.columns,
          [container]: {
            ...prev.columns[container],
            taskIds: prev.columns[container].taskIds.filter(id => id !== taskId)
          }
        }
      };
    });
  };

  const handleToggleComplete = (task: Task) => {
    setData(prev => ({
      ...prev,
      tasks: { ...prev.tasks, [task.id]: { ...task, completed: !task.completed } }
    }));
  };

  const openAddModal = (colId: string) => {
    setEditingTask(null);
    setAddingToColId(colId);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const columnsList = Object.values(data.columns);

  // --- Phase 3: LIVE TRACKER ---
  const [currentRealTime, setCurrentRealTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentRealTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const currentDayIndex = currentRealTime.getDay(); // 0 is SUN
  const dayPrefixes = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayColId = `col-${dayPrefixes[currentDayIndex]}`;
  const rightNowMinutes = currentRealTime.getHours() * 60 + currentRealTime.getMinutes();

  // --- Phase 2: EXPORT / IMPORT / SETTINGS ---
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planner_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const importedData = JSON.parse(ev.target?.result as string);
        if (importedData && importedData.tasks && importedData.columns) {
          setData(importedData);
          alert('Backup importado com sucesso!');
        }
      } catch (err) {
        alert('Erro ao ler arquivo de backup.');
      }
    };
    reader.readAsText(file);
  };

  const updateSetting = (key: string, val: number | string) => {
    setData(prev => ({
      ...prev,
      settings: {
        ...(prev.settings || { startHour: 8, startMinute: 0 }),
        [key]: val
      }
    }));
  };

  const startHour = data.settings?.startHour ?? 8;
  const startMinute = data.settings?.startMinute ?? 0;
  const monthName = data.settings?.monthName || 'Abril';

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCorners} 
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div style={{ padding: '30px 40px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Top Header Area */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input 
              value={monthName}
              onChange={e => updateSetting('monthName', e.target.value)}
              style={{ fontSize: '2rem', color: 'var(--text-light)', fontWeight: 800, background: 'transparent', border: 'none', width: '120px', outline: 'none' }}
              title="Alterar Mês"
            />
            <h1 style={{ fontSize: '2rem', color: 'var(--text-light)', fontWeight: 400, margin: 0 }}>Planner de Rotina</h1>
          </div>
          
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', backgroundColor: 'var(--surface0)', padding: '10px 20px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--surface1)' }}>Início:</span>
              <input type="number" min="0" max="23" value={startHour} onChange={e => updateSetting('startHour', parseInt(e.target.value) || 0)} style={{ width: '60px', padding: '6px' }} />
              <span style={{ color: 'var(--surface1)' }}>:</span>
              <input type="number" min="0" max="59" value={startMinute} onChange={e => updateSetting('startMinute', parseInt(e.target.value) || 0)} style={{ width: '60px', padding: '6px' }} />
            </div>

            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-glass)' }}></div>
            
            <button onClick={handleExport} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              Exportar
            </button>
            
            <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-light)' }}>
              Importar
              <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
            </label>
          </div>
        </header>

        {/* Special Events Top Row */}
        <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '10px' }}>
           {data.events.map(event => (
             <div key={event.id} className="glass-panel" style={{ padding: '16px', minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
               <button 
                 onClick={() => handleDeleteEvent(event.id)}
                 style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px', fontSize: '1rem' }}
                 title="Remover Evento"
               >✖</button>
               <span style={{ fontWeight: 800, fontSize: '1.2rem' }}>{event.dateStr}</span>
               <span style={{ fontSize: '0.9rem', color: '#ccc', lineHeight: '1.4' }}>{event.title}</span>
             </div>
           ))}
           <div 
            className="glass-panel" 
            style={{ padding: '16px', minWidth: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: 0.5 }}
            onClick={() => {
              const dateStr = prompt("Data (ex: 15):");
              const title = prompt("Título do Evento:");
              if (dateStr && title) {
                setData(prev => ({...prev, events: [...prev.events, { id: `evt-${Date.now()}`, dateStr, title }]}));
              }
            }}
          >
             + Adicionar Evento Especial
           </div>
        </div>

        {/* Kanban Board Area */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: '20px' }}>
          {columnsList.map(col => (
            <div key={col.id} style={{ flex: '1 0 160px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <DroppableContainer 
                id={col.id}
                title={col.title}
                items={col.taskIds.map(id => data.tasks[id]).filter(Boolean)}
                onEditTask={openEditModal}
                onToggleComplete={handleToggleComplete}
                
                startHour={startHour}
                startMinute={startMinute}
                
                isToday={col.id === todayColId}
                rightNowMinutes={col.id === todayColId ? rightNowMinutes : -1}
              />
              <button 
                onClick={() => openAddModal(col.id)}
                style={{ padding: '8px', fontSize: '0.9rem', color: 'var(--surface1)', backgroundColor: 'var(--mantle)', borderRadius: '8px' }}
              >
                + Pílula
              </button>
            </div>
          ))}
        </div>

        <DragOverlay>
          {activeTask ? <TaskItem task={activeTask} /> : null}
        </DragOverlay>

        <TaskModal 
          isOpen={isModalOpen}
          initialData={editingTask}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      </div>
    </DndContext>
  );
}
