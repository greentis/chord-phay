import { useEffect, useState } from 'react';
import { startAudioContext, playNote, releaseNote, playChord, releaseChord, releasePedal } from '../utils/audio';

import { keyToNote, keyToChordModifier, keyControl } from '../utils/keybinds';
import { notesFromChord, bestFitChordInversion } from '../utils/chordEngine';

const PIANO_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']; // For chord mode key tracking

interface KeyboardListenerProps {
  mode: 'piano' | 'chord';
  setMode: React.Dispatch<React.SetStateAction<'piano' | 'chord'>>;
  activeNotes: Set<string>;
  setActiveNotes: React.Dispatch<React.SetStateAction<Set<string>>>;
  chordName: string;
  setChordName: React.Dispatch<React.SetStateAction<string>>;
  selectedKey: string;
  omit: string;
  setOmit: React.Dispatch<React.SetStateAction<string>>;
}

function normalizeKey(str: string): string {
  return str.replace('<', ',').replace('>', '.').replace(':', ';').replace('"', '\'');
}

export default function KeyboardListener({
  mode, setMode,
  activeNotes, setActiveNotes,
  chordName, setChordName,
  selectedKey,
  omit, setOmit
}: KeyboardListenerProps) {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set()); // For chord mode key tracking
  const [tonic, setTonic] = useState(''); // For chord mode tonic tracking

  useEffect(() => {
      const handleKeyDown = async (e: KeyboardEvent) => {
        startAudioContext();
        const capsLockOn = e.getModifierState && e.getModifierState('CapsLock');

        if (keyControl(e.key) === 'Toggle Mode') {
          setMode(prev => prev === 'piano' ? 'chord' : 'piano');
          setActiveNotes(new Set());
          setPressedKeys(new Set());
          setChordName('');
          setTonic('');
          setOmit('');
          return;
        }
        if (e.key == "CapsLock") {
          if (!capsLockOn) {
            releasePedal();
          }
        }

        // console.log(`Key down: ${key}`); // Debug log
        e.preventDefault(); // prevent browser shortcuts (scroll, etc.)
        await startAudioContext();

        const key = normalizeKey(e.key); // Normalize special keys for consistent handling

        let t = tonic;
  
        if (mode === 'piano') {
          const note = keyToNote(key);

          if (note && !activeNotes.has(note)) {
            playNote(note, 0.85); // velocity ~85%
            setActiveNotes(prev => new Set([...prev, note]));
          }
        } else {
          // Special Key handling
          let o = omit;
          if (keyControl(key) === 'Toggle Omit') {
            o = o === '' ? '3' : o === '3' ? '5' : '';
            setOmit(o);
          }
          else {
            setPressedKeys(prev => new Set([...prev, key.toLowerCase()]));
          }

          // Chord mode key tracking
          let keys = Array.from(pressedKeys).concat(key.toLowerCase());
          if (keys.some(key => PIANO_KEYS.includes(key.toUpperCase()))) {
            const chordType = keys.map(key => keyToChordModifier(key)).filter(mod => mod !== null);
            if (PIANO_KEYS.includes(key.toUpperCase())) {
              setTonic(key.toUpperCase());
              t = key.toUpperCase();
            }
            let notes = notesFromChord({chordType, tonic: t, setChordName, omit: o});
            notes = bestFitChordInversion(notes, selectedKey);

            // Release previous chord if changing chords mid-press
            if (!(notes.every(note => activeNotes.has(note)) && activeNotes.size === notes.length)) {
              releaseChord(Array.from(activeNotes));

              // Play new chord
              playChord(notes, 0.85); // velocity ~85%
              setActiveNotes(new Set(notes)); // Track active chord notes for release
              console.log(`Chord played: ${chordName} (${notes.join(', ')})`); // Debug log
            }
          }
        }
      };
  
      const handleKeyUp = (e: KeyboardEvent) => {
        const capsLockOn = e.getModifierState && e.getModifierState('CapsLock');
        const key = normalizeKey(e.key); // Normalize special keys for consistent handling

        e.preventDefault(); // prevent browser shortcuts (scroll, etc.)

        if (mode === 'piano') {
          const note = keyToNote(key);
          if (note && activeNotes.has(note)) {
            releaseNote(note, capsLockOn);
            setActiveNotes(prev => {
              const next = new Set(prev);
              next.delete(note);
              return next;
            });
          }
        } else {
          // Special Key handling
          if (keyControl(key) === 'Toggle Omit') {
            return;
          }

          // Chord mode key tracking
          setPressedKeys(prev => {
            const next = new Set(prev);
            next.delete(key.toLowerCase());
            return next;
          });
          let keys = Array.from(pressedKeys).filter(k => k !== key.toLowerCase());
          if (keys.some(key => PIANO_KEYS.includes(key.toUpperCase()))) {
            const chordType = keys.map(key => keyToChordModifier(key)).filter(mod => mod !== null);
            let notes = notesFromChord({chordType, tonic, setChordName, omit});
            notes = bestFitChordInversion(notes, selectedKey);

            // Release previous chord if changing chords mid-press
            if (!(notes.every(note => activeNotes.has(note)) && activeNotes.size === notes.length)) {
              
              releaseChord(Array.from(activeNotes), capsLockOn);

              // Play new chord
              playChord(notes, 0.85); // velocity ~85%
              setActiveNotes(new Set(notes)); // Track active chord notes for release
              console.log(`Chord played: ${chordName} (${notes.join(', ')})`); // Debug log
            }
          } else if (activeNotes.size > 0) {
            releaseChord(Array.from(activeNotes), capsLockOn);
            setActiveNotes(new Set());
            setChordName('');
          }
        }
      };
  
      window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
          window.removeEventListener('keydown', handleKeyDown);
          window.removeEventListener('keyup', handleKeyUp);
        };
      }, [mode, activeNotes, pressedKeys]);

  // This component doesn't render anything
  return null;
}