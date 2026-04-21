'use client';

import { useState, useEffect } from 'react';
import styles from './TaskList.module.css';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('arrakis_tasks');
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        console.error('Failed to parse tasks', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage when tasks change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('arrakis_tasks', JSON.stringify(tasks));
    }
  }, [tasks, isLoaded]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    
    const task: Task = {
      id: Date.now().toString(),
      text: newTask.trim(),
      completed: false,
    };
    
    setTasks([...tasks, task]);
    setNewTask('');
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  if (!isLoaded) return null; // Prevent hydration mismatch

  return (
    <div className={`boxy-container ${styles.taskListContainer}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>DIRECTIVES</h2>
        <span className={styles.taskCount}>
          {tasks.filter(t => !t.completed).length} REMAINING
        </span>
      </div>

      <form onSubmit={addTask} className={styles.inputGroup}>
        <input
          type="text"
          className={`boxy-input ${styles.taskInput}`}
          placeholder="ENTER NEW DIRECTIVE..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button type="submit" className={`boxy-button primary ${styles.addBtn}`}>
          ADD
        </button>
      </form>

      <ul className={styles.list}>
        {tasks.length === 0 ? (
          <li className={styles.emptyState}>NO ACTIVE DIRECTIVES</li>
        ) : (
          tasks.map(task => (
            <li key={task.id} className={styles.taskItem}>
              <button 
                className={`${styles.checkbox} ${task.completed ? styles.checked : ''}`}
                onClick={() => toggleTask(task.id)}
                aria-label="Toggle completion"
              >
                {task.completed && '✓'}
              </button>
              <span className={`${styles.taskText} ${task.completed ? styles.completedText : ''}`}>
                {task.text}
              </span>
              <button 
                className={`boxy-button ${styles.deleteBtn}`}
                onClick={() => removeTask(task.id)}
                aria-label="Remove task"
              >
                X
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
