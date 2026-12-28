'use client';

import React, { useState } from 'react';
import styles from './StickyNote.module.css';
import { soundManager } from '@/utils/soundManager';
import { useStoredState } from '@/hooks/useStoredState';

interface Note {
  id: string;
  x: number;
  y: number;
  text: string;
}

const NO_NOTES: Note[] = [];
const isNoteList = (v: unknown): v is Note[] =>
  Array.isArray(v) && v.every((n) => typeof n?.id === 'string' && typeof n?.text === 'string' && Number.isFinite(n?.x) && Number.isFinite(n?.y));

export default function NoteManager() {
  const [notes, setNotes] = useStoredState('daily-desk:notes', NO_NOTES, isNoteList);

  const addNote = () => {
    soundManager.playClick();
    const newNote: Note = {
      id: crypto.randomUUID(),
      x: window.innerWidth / 2 - 100,
      y: window.innerHeight / 2 - 100,
      text: ''
    };
    setNotes((all) => [...all, newNote]);
  };

  const updateNote = (id: string, text: string) => {
    setNotes((all) => all.map(n => n.id === id ? { ...n, text } : n));
  };

  const updatePosition = (id: string, x: number, y: number) => {
    setNotes((all) => all.map(n => n.id === id ? { ...n, x, y } : n));
  };

  const deleteNote = (id: string) => {
    soundManager.playClick();
    setNotes((all) => all.filter(n => n.id !== id));
  };

  return (
    <>
      <button 
        className={`pill-button widget-red ${styles.addNoteBtn}`}
        onClick={addNote}
      >
        + Note
      </button>

      {notes.map(note => (
        <StickyNote 
          key={note.id}
          note={note}
          onUpdate={(text) => updateNote(note.id, text)}
          onMove={(x, y) => updatePosition(note.id, x, y)}
          onDelete={() => deleteNote(note.id)}
        />
      ))}
    </>
  );
}

function StickyNote({ note, onUpdate, onMove, onDelete }: { 
  note: Note; 
  onUpdate: (t: string) => void;
  onMove: (x: number, y: number) => void;
  onDelete: () => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    // Don't drag if clicking the textarea or delete button
    if ((e.target as HTMLElement).tagName === 'TEXTAREA' || (e.target as HTMLElement).tagName === 'BUTTON') return;
    
    setIsDragging(true);
    setOffset({
      x: e.clientX - note.x,
      y: e.clientY - note.y
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    onMove(e.clientX - offset.x, e.clientY - offset.y);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div 
      className={`widget widget-light ${styles.note}`}
      style={{ 
        transform: `translate(${note.x}px, ${note.y}px)`,
        zIndex: isDragging ? 100 : 10 
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className={styles.noteHeader}>
        <div className={styles.dragIndicator}>
          <div className={styles.dot}></div><div className={styles.dot}></div><div className={styles.dot}></div>
        </div>
        <button className={styles.deleteBtn} onClick={onDelete} aria-label="Delete note">X</button>
      </div>
      <textarea 
        className={styles.textarea}
        value={note.text}
        onChange={(e) => onUpdate(e.target.value)}
        placeholder="Type here..."
        aria-label="Note text"
      />
    </div>
  );
}
