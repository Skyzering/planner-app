import { useState, useEffect } from 'react';
import { CATEGORIES } from '../types';
import type { Task, CategoryId } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  onDelete?: (taskId: string) => void;
  initialData?: Task | null;
}

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, onDelete, initialData }) => {
  const [content, setContent] = useState('');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [categoryId, setCategoryId] = useState<CategoryId>('organizacao');
  const [startTime, setStartTime] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setContent(initialData.content);
      setDurationMinutes(initialData.durationMinutes || 60);
      setCategoryId(initialData.categoryId);
      setStartTime(initialData.startTime || '');
    } else {
      setContent('');
      setDurationMinutes(60);
      setCategoryId('organizacao');
      setStartTime('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSave({ content, durationMinutes, categoryId, startTime: startTime.trim() || undefined });
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="glass-panel" style={{
        width: '100%', maxWidth: '400px', backgroundColor: 'var(--mantle)',
        padding: '24px', position: 'relative'
      }}>
        <h2 style={{ marginBottom: '20px', color: 'var(--text-light)' }}>
          {initialData ? 'Editar Pílula' : 'Nova Pílula'}
        </h2>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--surface1)' }}>Nome da Tarefa / Atividade</label>
            <input 
              value={content} 
              onChange={e => setContent(e.target.value)}
              placeholder="Ex: Academia"
              autoFocus
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--surface1)' }}>Horário de Início (Opcional)</label>
            <input 
              type="time"
              value={startTime} 
              onChange={e => setStartTime(e.target.value)}
              placeholder="Ex: 08:00"
            />
            <small style={{ color: 'var(--surface2)', fontSize: '0.8rem' }}>Preencha apenas se quiser forçar o início cascata a partir dessa tarefa.</small>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--surface1)' }}>Duração (Minutos)</label>
            <input 
              type="number"
              min="0"
              step="5"
              value={durationMinutes} 
              onChange={e => setDurationMinutes(parseInt(e.target.value) || 0)}
              placeholder="Ex: 60"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--surface1)' }}>Cor da Pílula</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
              {Object.values(CATEGORIES).map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  title={cat.label}
                  onClick={() => setCategoryId(cat.id)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: cat.colorVar,
                    border: categoryId === cat.id ? '3px solid white' : '2px solid transparent',
                    cursor: 'pointer',
                    boxShadow: categoryId === cat.id ? `0 0 12px ${cat.colorVar}` : 'none',
                    transition: 'all 0.2s ease'
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
            {initialData && onDelete ? (
               <button 
                type="button" 
                onClick={() => { onDelete(initialData.id); onClose(); }}
                style={{ padding: '8px', color: 'var(--c-red)' }}
              >
                Excluir
              </button>
            ) : <div />}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                type="button" 
                onClick={onClose}
                style={{ padding: '8px 16px', color: 'var(--text-light)' }}
              >
                Cancelar
              </button>
              <button 
                type="submit"
                style={{ 
                  padding: '8px 20px', 
                  backgroundColor: 'var(--c-blue-light)', 
                  color: 'var(--text-dark)',
                  fontWeight: 700,
                  borderRadius: '8px'
                }}
              >
                Salvar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
