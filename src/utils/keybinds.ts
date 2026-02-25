// Mode 1
export const CHORD_MODIFIERS: Record<string, string> = {
  '2':        'sus2',
  '4':        'sus4',
  '6':        'add6',
  '7':        '7',   
  '9':        '9',   
  '-':        '11',  
  '=':        '13',  
  'space':    '7',   
  ' ':        '7',   
  'control':  'maj',
  'shift':    'm', 
  '.':        'flat',
  ',':        'sharp',
  '/':        'dim', 
  "alt":        'aug', 
};

// Mode 2
export interface KeyToNoteMap {
  [key: string]: string; // lowercase key → note name (e.g. "a" → "C4")
}

export const DEFAULT_PIANO_KEYMAP: KeyToNoteMap = {
  // Lower octave (C4 – B4)
  'z':     'C3',
  's':     'Cs3',   // black keys on top row
  'x':     'D3',
  'd':     'Ds3',
  'c':     'E3',
  'v':     'F3',
  'g':     'Fs3',
  'b':     'G3',
  'h':     'Gs3',
  'n':     'A3',
  'j':     'As3',
  'm':     'B3',

  ',':     'C4',   
  'l':     'Cs4',
  '.':     'D4',
  ';':     'Ds4',
  '/':     'E4',

  // Upper octave (C4 – B4)
  'tab':   'G3',
  '1':     'Gs3',
  'q':     'A3',
  '2':     'As3',
  'w':     'B3',
  'e':     'C4',
  '4':     'Cs4',
  'r':     'D4',
  '5':     'Ds4',
  't':     'E4',
  'y':     'F4',
  '7':     'Fs4',
  'u':     'G4',
  '8':     'Gs4',
  'i':     'A4',
  '9':     'As4',
  'o':     'B4',

  'p':     'C5',
  '-':     'Cs5',
  '[':     'D5',
  '=':     'Ds5',
  ']':     'E5',
  '\\':    'F5',
};

export const MIXED_MODE_NOTES: KeyToNoteMap = {
  // Piano Notes
  'q':     'Gs3',
  'a':     'A3',
  'w':     'As3',
  's':     'B3',
  'd':     'C4',
  'r':     'Cs4',
  'f':     'D4',
  't':     'Ds4',
  'g':     'E4',
  'h':     'F4',
  'u':     'Fs4',
  'j':     'G4',
  'i':     'Gs4',
  'k':     'A4',
  'o':     'As4',
  'l':     'B4',
  ';':     'C5',
  '[':     'Cs5',
  "'":     'D5',
  ']':     'Ds5',
};

export const MIXED_MODE_CHORDS: Record<string, string> = {
    // Chord Name
  'z':     'a',
  'x':     'b',
  'c':     'c',
  'v':     'd',
  'b':     'e',
  'n':     'f',
  'm':     'g'
};

export const KEY_CONTROLS: Record<string, string> = {
  'enter': 'Toggle Mode',
  'tab':   'Toggle Omit',
  'capslock': 'Toggle Pedal',
};

let mode: 'piano' | 'chord' | 'mixed' = 'chord';

export function setKeybindMode(newMode: 'piano' | 'chord' | 'mixed') {
  mode = newMode;
}

export function keyToNote(key: string): string | null {
  const normalizedKey = key.toLowerCase();
  return mode === 'mixed' ? MIXED_MODE_NOTES[normalizedKey] || null : DEFAULT_PIANO_KEYMAP[normalizedKey] || null;
}

export function keyToChordRoot(key: string): string | null {
  const normalizedKey = key.toLowerCase();
  return mode === 'mixed' ? MIXED_MODE_CHORDS[normalizedKey] || null : normalizedKey;
}

export function keyToChordModifier(key: string): string | null {
  const normalizedKey = key.toLowerCase();
  return CHORD_MODIFIERS[normalizedKey] || null;
}

export function keyControl(key: string): string | null {
  const normalizedKey = key.toLowerCase();
  return KEY_CONTROLS[normalizedKey] || null;
}