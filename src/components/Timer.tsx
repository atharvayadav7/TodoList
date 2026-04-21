'use client';

import { useState, useEffect } from 'react';
import styles from './Timer.module.css';
import { soundManager } from '@/utils/soundManager';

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
        soundManager.playTick(); // Tick sound every second
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      // Auto-switch mode when timer hits 0
      soundManager.playAlarm(); // Alarm sound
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

  const toggleTimer = () => {
    soundManager.playClick();
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    soundManager.playClick();
    setIsRunning(false);
    setTimeLeft(isWorkMode ? WORK_TIME : BREAK_TIME);
  };

  const switchMode = (toWork: boolean) => {
    soundManager.playClick();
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
    <div className={`widget widget-dark ${styles.timerContainer}`}>
      <div className={styles.header}>
        <h2 className={`dot-matrix ${styles.title}`}>{isWorkMode ? 'WORK' : 'BREAK'}</h2>
        <div className={styles.modeToggle}>
          <button 
            className={`pill-button ${isWorkMode ? 'red' : 'light'} ${styles.smallPill}`}
            onClick={() => switchMode(true)}
          >
            25M
          </button>
          <button 
            className={`pill-button ${!isWorkMode ? 'red' : 'light'} ${styles.smallPill}`}
            onClick={() => switchMode(false)}
          >
            5M
          </button>
        </div>
      </div>
      
      <div className={styles.displayWrapper}>
        <div className={`dot-matrix ${styles.display}`}>
          {formatTime(timeLeft)}
        </div>
      </div>
      
      <div className={styles.controls}>
        <button className={`pill-button ${isRunning ? 'light' : 'red'} ${styles.controlBtn}`} onClick={toggleTimer}>
          {isRunning ? 'PAUSE' : 'START'}
        </button>
        <button className={`circle-button widget-light ${styles.resetBtn}`} onClick={resetTimer} aria-label="Reset Timer">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
