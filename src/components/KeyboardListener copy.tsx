import { useEffect, useState } from 'react';
import { startAudioContext, playNote, releaseNote, playChord, releaseChord, releasePedal } from '../utils/audio';

import { keyToNote, keyToChordRoot, keyToChordModifier, keyControl, setKeybindMode } from '../utils/keybinds';
import { notesFromChord, bestFitChordInversion } from '../utils/chordEngine';

const PIANO_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']; // For chord mode key tracking

interface KeyboardListenerProps {
  mode: 'piano' | 'chord' | 'mixed';
  setMode: React.Dispatch<React.SetStateAction<'piano' | 'chord' | 'mixed'>>;
  activeNotes: Set<string>;
  setActiveNotes: React.Dispatch<React.SetStateAction<Set<string>>>;
  chordNotes: Set<string>;
  setChordNotes: React.Dispatch<React.SetStateAction<Set<string>>>;
  chordName: string;
  setChordName: React.Dispatch<React.SetStateAction<string>>;
  pedalOn: boolean;
  setPedalOn: React.Dispatch<React.SetStateAction<boolean>>;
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
  pedalOn, setPedalOn,
  selectedKey,
  omit, setOmit
}: KeyboardListenerProps) {
  const [chordNotes, setChordNotes] = useState<Set<string>>(new Set()); // For chord mode key tracking
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set()); // For chord mode modifier tracking
  const [tonic, setTonic] = useState(''); // For chord mode tonic tracking

  useEffect(() => {
      const handleKeyDown = async (e: KeyboardEvent) => {
        startAudioContext();

        

        // console.log(`Key down: ${key}`); // Debug log
        e.preventDefault(); // prevent browser shortcuts (scroll, etc.)
        await startAudioContext();

        const key = normalizeKey(e.key); // Normalize special keys for consistent handling

        if (keyControl(e.key) === 'Toggle Mode') {
          const nextMode = mode === 'chord' ? 'piano' : mode === 'piano' ? 'mixed' : 'chord';
          setMode(nextMode);
          setKeybindMode(nextMode);
          setActiveNotes(new Set());
          setChordNotes(new Set());
          setChordName('');
          setTonic('');
          setOmit('');
          return;
        }
        else if (keyControl(e.key) === 'Toggle Pedal') {
          setPedalOn((prev: Boolean) => !prev);
          return;
        }

        let t = tonic;
  
        if (mode === 'piano' || mode === 'mixed') {
          const note = keyToNote(key);

          if (note && !activeNotes.has(note)) {
            playNote(note, 0.85); // velocity ~85%
            setActiveNotes(prev => new Set([...prev, note]));
          }
        }
        if (mode === 'chord' || mode === 'mixed') {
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
          let keys = Array.from(pressedKeys).concat(key);
          console.log(`Pressed keys for chord: ${keys}`); // Debug log
          if (keys.some(k => PIANO_KEYS.includes(keyToChordRoot(k)?.toUpperCase() || ''))) {
            const chordType = keys.map(k => keyToChordModifier(k)).filter(mod => mod !== null);
            const root = keyToChordRoot(key)?.toUpperCase() || '';
            console.log(`chordType: ${chordType}, root: ${root}, omit: ${o}`); // Debug log

            if (PIANO_KEYS.includes(root)) {
              setTonic(root);
              t = root;
            }
            let notes = notesFromChord({chordType, tonic: t, setChordName, omit: o});
            notes = bestFitChordInversion(notes, selectedKey);

            // Release previous chord if changing chords mid-press
            if (!(notes.every(note => chordNotes.has(note)) && chordNotes.size === notes.length)) {
              releaseChord(Array.from(chordNotes));
              releasePedal();

              // Play new chord
              playChord(notes, 0.85); // velocity ~85%
              setActiveNotes(new Set(notes)); // Track active chord notes for release
              setChordNotes(new Set(notes));
              setPressedKeys(new Set(keys));
              console.log(`Chord played: ${chordName} (${notes.join(', ')})`); // Debug log
            }
          }
        }
      };
  
      const handleKeyUp = (e: KeyboardEvent) => {
        const key = normalizeKey(e.key); // Normalize special keys for consistent handling

        e.preventDefault(); // prevent browser shortcuts (scroll, etc.)

        if (mode === 'piano' || mode === 'mixed') {
          const note = keyToNote(key);
          if (note && activeNotes.has(note)) {
            releaseNote(note, pedalOn);
            setActiveNotes(prev => {
              const next = new Set(prev);
              next.delete(note);
              return next;
            });
          }
        }
        if (mode === 'chord' || mode === 'mixed') {
          // Special Key handling
          if (keyControl(key)) {
            return;
          }

          // Chord mode key tracking
          setPressedKeys(prev => {
            const next = new Set(prev);
            next.delete(key.toLowerCase());
            return next;
          });

          let keys = Array.from(pressedKeys).filter(k=> k !== key.toLowerCase());
          if (keys.some(key => PIANO_KEYS.includes(keyToChordRoot(key)?.toUpperCase() || ''))) {
            const chordType = keys.map(key => keyToChordModifier(key)).filter(mod => mod !== null);
            let notes = notesFromChord({chordType, tonic, setChordName, omit});
            notes = bestFitChordInversion(notes, selectedKey);

            // Release previous chord if changing chords mid-press
            if (!(notes.every(note => chordNotes.has(note)) && chordNotes.size === notes.length)) {
              releaseChord(Array.from(chordNotes));
              releasePedal(); // Ensure pedal releases any notes that might be held

              // Play new chord
              playChord(notes, 0.85); // velocity ~85%
              setActiveNotes(new Set(notes)); // Track active chord notes for release
              setChordNotes(new Set(notes));
              console.log(`Chord played: ${chordName} (${notes.join(', ')})`); // Debug log
            }
          } else if (chordNotes.size > 0) {
            releaseChord(Array.from(chordNotes), pedalOn);
            setActiveNotes(new Set());
            setChordNotes(new Set());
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
      }, [mode, activeNotes, pressedKeys, chordNotes]);

  // This component doesn't render anything
  return null;
}