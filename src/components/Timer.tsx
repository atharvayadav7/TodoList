'use client';

import { useState, useEffect } from 'react';
import styles from './Timer.module.css';

const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

export default function Timer() {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkMode, setIsWorkMode] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Auto-switch mode when timer hits 0
      setIsRunning(false);
      if (isWorkMode) {
        setIsWorkMode(false);
        setTimeLeft(BREAK_TIME);
      } else {
        setIsWorkMode(true);
        setTimeLeft(WORK_TIME);
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, isWorkMode]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(isWorkMode ? WORK_TIME : BREAK_TIME);
  };

  const switchMode = (toWork: boolean) => {
    setIsRunning(false);
    setIsWorkMode(toWork);
    setTimeLeft(toWork ? WORK_TIME : BREAK_TIME);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`boxy-container ${styles.timerContainer}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>CHRONO</h2>
        <div className={styles.modeToggle}>
          <button 
            className={`boxy-button ${isWorkMode ? 'primary' : ''}`}
            onClick={() => switchMode(true)}
          >
            WORK
          </button>
          <button 
            className={`boxy-button ${!isWorkMode ? 'primary' : ''}`}
            onClick={() => switchMode(false)}
          >
            BREAK
          </button>
        </div>
      </div>
      
      <div className={styles.display}>
        {formatTime(timeLeft)}
      </div>
      
      <div className={styles.controls}>
        <button className={`boxy-button ${styles.controlBtn}`} onClick={toggleTimer}>
          {isRunning ? 'PAUSE' : 'START'}
        </button>
        <button className={`boxy-button ${styles.controlBtn}`} onClick={resetTimer}>
          RESET
        </button>
      </div>
    </div>
  );
}
