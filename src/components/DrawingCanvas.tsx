'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './DrawingCanvas.module.css';
import { useTheme } from '@/context/ThemeContext';

export default function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false); // Toggled by a button
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set actual size in memory (scaled to account for extra pixel density)
    const setCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      // Only resize if it actually changed to avoid clearing
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        // Save current content
        const ctx = canvas.getContext('2d');
        let imgData: ImageData | null = null;
        if (ctx && canvas.width > 0) {
           try { imgData = ctx.getImageData(0, 0, canvas.width, canvas.height); } catch { /* the drawing can't be read back: start empty */ }
        }

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        const ctx2 = canvas.getContext('2d');
        if (ctx2) {
          ctx2.scale(dpr, dpr);
          ctx2.lineCap = 'round';
          ctx2.lineJoin = 'round';
          if (imgData) {
            ctx2.putImageData(imgData, 0, 0);
          }
        }
      }
    };

    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);
    return () => window.removeEventListener('resize', setCanvasSize);
  }, []);

  const getCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode) return;
    const coords = getCoordinates(e);
    if (!coords) return;

    setIsDrawing(true);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      // Set line style based on theme
      ctx.strokeStyle = '#da2929'; // Always red accent for pencil
      ctx.lineWidth = 3;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isDrawingMode) return;
    const coords = getCoordinates(e);
    if (!coords) return;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    }
  };

  const stopDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode) return;
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.closePath();
    }
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className={`${styles.canvas} ${isDrawingMode ? styles.drawingMode : ''}`}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={stopDrawing}
        onPointerCancel={stopDrawing}
      />
      
      {/* Floating Toolbar */}
      <div className={`widget widget-${theme === 'dark' ? 'dark' : 'light'} ${styles.toolbar}`}>
        <button 
          className={`circle-button ${isDrawingMode ? 'widget-red' : 'widget-' + (theme === 'dark' ? 'light' : 'dark')}`}
          onClick={() => setIsDrawingMode(!isDrawingMode)}
          aria-label="Toggle Drawing Mode"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDrawingMode ? 'white' : 'currentColor'} strokeWidth="2">
            <path d="M12 19l7-7 3 3-7 7-3-3z"></path>
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path>
            <path d="M2 2l7.586 7.586"></path>
            <circle cx="11" cy="11" r="2"></circle>
          </svg>
        </button>
        <button 
          className={`circle-button widget-${theme === 'dark' ? 'light' : 'dark'}`}
          onClick={clearCanvas}
          aria-label="Clear Canvas"
        >
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
          </svg>
        </button>
      </div>
    </>
  );
}
