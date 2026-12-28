'use client';

import { useState, useEffect } from 'react';
import styles from './Timer.module.css';
import { soundManager } from '@/utils/soundManager';
import { formatTime, secondsLeft } from '@/utils/timer';

const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

export default function Timer() {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [endsAt, setEndsAt] = useState<number | null>(null); // clock time at which the running timer ends
  const [isWorkMode, setIsWorkMode] = useState(true);
  const isRunning = endsAt !== null;

  useEffect(() => {
    if (endsAt === null) return;
    const interval = setInterval(() => {
      const left = secondsLeft(endsAt, Date.now());
      if (left > 0) {
        setTimeLeft(left);
        soundManager.playTick();
        return;
      }
      soundManager.playAlarm();
      setEndsAt(null);
      setIsWorkMode(!isWorkMode);
      setTimeLeft(isWorkMode ? BREAK_TIME : WORK_TIME);
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt, isWorkMode]);

  const toggleTimer = () => {
    soundManager.playClick();
    setEndsAt(isRunning ? null : Date.now() + timeLeft * 1000);
  };

  const resetTimer = () => {
    soundManager.playClick();
    setEndsAt(null);
    setTimeLeft(isWorkMode ? WORK_TIME : BREAK_TIME);
  };

  const switchMode = (toWork: boolean) => {
    soundManager.playClick();
    setEndsAt(null);
    setIsWorkMode(toWork);
    setTimeLeft(toWork ? WORK_TIME : BREAK_TIME);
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
