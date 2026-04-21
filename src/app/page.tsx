'use client';

import Timer from '@/components/Timer';
import TaskList from '@/components/TaskList';
import DrawingCanvas from '@/components/DrawingCanvas';
import NoteManager from '@/components/NoteManager';
import { useTheme } from '@/context/ThemeContext';
import styles from './page.module.css';

export default function Home() {
  const { theme, toggleTheme } = useTheme();

  return (
    <main className={styles.workspace}>
      <DrawingCanvas />
      
      <NoteManager />

      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.headerDot}></div>
          <h1 className={styles.title}>NOTHING JAM</h1>
        </div>
        <button 
          className={`pill-button widget-${theme === 'dark' ? 'light' : 'dark'}`}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? 'LIGHT MODE' : 'DARK MODE'}
        </button>
      </header>

      <div className={styles.widgetsLayer}>
        <div className={styles.timerWrapper}>
          <Timer />
        </div>
        <div className={styles.tasksWrapper}>
          <TaskList />
        </div>
      </div>
    </main>
  );
}
