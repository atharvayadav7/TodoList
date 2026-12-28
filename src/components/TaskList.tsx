'use client';

import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import styles from './TaskList.module.css';
import { soundManager } from '@/utils/soundManager';
import { useStoredState } from '@/hooks/useStoredState';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

const NO_TASKS: Task[] = [];
const isTaskList = (v: unknown): v is Task[] =>
  Array.isArray(v) && v.every((t) => typeof t?.id === 'string' && typeof t?.text === 'string');

interface SortableTaskProps {
  task: Task;
  onToggle: (id: string, completed: boolean) => void;
  onRemove: (id: string) => void;
}

function SortableTaskItem({ task, onToggle, onRemove }: SortableTaskProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 2 : 1,
    boxShadow: isDragging ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
  };

  return (
    <li 
      ref={setNodeRef} 
      style={style} 
      className={`${styles.taskItem} ${task.completed ? styles.taskItemCompleted : ''}`}
    >
      <div 
        className={styles.dragHandle} 
        {...attributes} 
        {...listeners}
        aria-label="Drag to reorder"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="9" cy="5" r="1"/>
          <circle cx="9" cy="12" r="1"/>
          <circle cx="9" cy="19" r="1"/>
          <circle cx="15" cy="5" r="1"/>
          <circle cx="15" cy="12" r="1"/>
          <circle cx="15" cy="19" r="1"/>
        </svg>
      </div>
      <button 
        className={`${styles.checkbox} ${task.completed ? styles.checked : ''}`}
        onClick={() => onToggle(task.id, task.completed)}
        aria-label="Toggle completion"
      >
        {task.completed && <div className={styles.checkmark}></div>}
      </button>
      <span className={`${styles.taskText} ${task.completed ? styles.completedText : ''}`}>
        {task.text}
      </span>
      <button 
        className={styles.deleteBtn}
        onClick={() => onRemove(task.id)}
        aria-label="Remove task"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </li>
  );
}

export default function TaskList() {
  const [tasks, setTasks] = useStoredState('daily-desk:tasks', NO_TASKS, isTaskList);
  const [newTask, setNewTask] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    
    soundManager.playClick();
    const task: Task = {
      id: crypto.randomUUID(),
      text: newTask.trim(),
      completed: false,
    };
    
    setTasks((all) => [...all, task]);
    setNewTask('');
  };

  const removeTask = (id: string) => {
    soundManager.playClick();
    setTasks((all) => all.filter((t) => t.id !== id));
  };

  const toggleTask = (id: string, currentlyCompleted: boolean) => {
    if (!currentlyCompleted) {
      soundManager.playSuccess();
    } else {
      soundManager.playClick();
    }

    setTasks((all) => all.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      soundManager.playClick();
      setTasks((items) => {
        const oldIndex = items.findIndex((t) => t.id === active.id);
        const newIndex = items.findIndex((t) => t.id === over.id);
        
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  return (
    <div className={`widget widget-light ${styles.taskListContainer}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>Tasks</h2>
        <span className={styles.taskCount}>
          {tasks.filter(t => !t.completed).length} active
        </span>
      </div>

      <form onSubmit={addTask} className={styles.inputGroup}>
        <input
          type="text"
          className={styles.taskInput}
          placeholder="New task..."
          aria-label="New task"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button type="submit" className={`pill-button widget-dark ${styles.addBtn}`} aria-label="Add task">
          +
        </button>
      </form>

      <ul className={styles.list}>
        {tasks.length === 0 ? (
          <li className={styles.emptyState}>All caught up.</li>
        ) : (
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={tasks.map(t => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {tasks.map(task => (
                <SortableTaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTask} 
                  onRemove={removeTask} 
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </ul>
    </div>
  );
}
