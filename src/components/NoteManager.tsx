'use client';

import React, { useState, useEffect } from 'react';
import styles from './StickyNote.module.css';
import { soundManager } from '@/utils/soundManager';

interface Note {
  id: string;
  x: number;
  y: number;
  text: string;
}

export default function NoteManager() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('arrakis_notes');
    if (saved) {
      try { setNotes(JSON.parse(saved)); } catch(e){}
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('arrakis_notes', JSON.stringify(notes));
    }
  }, [notes, isLoaded]);

  const addNote = () => {
    soundManager.playClick();
    const newNote: Note = {
      id: Date.now().toString(),
      x: window.innerWidth / 2 - 100,
      y: window.innerHeight / 2 - 100,
      text: ''
    };
    setNotes([...notes, newNote]);
  };

  const updateNote = (id: string, text: string) => {
    setNotes(notes.map(n => n.id === id ? { ...n, text } : n));
  };

  const updatePosition = (id: string, x: number, y: number) => {
    setNotes(notes.map(n => n.id === id ? { ...n, x, y } : n));
  };

  const deleteNote = (id: string) => {
    soundManager.playClick();
    setNotes(notes.filter(n => n.id !== id));
  };

  if (!isLoaded) return null;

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
        <button className={styles.deleteBtn} onClick={onDelete}>X</button>
      </div>
      <textarea 
        className={styles.textarea}
        value={note.text}
        onChange={(e) => onUpdate(e.target.value)}
        placeholder="Type here..."
      />
    </div>
  );
}
