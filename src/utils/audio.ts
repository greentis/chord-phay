import * as Tone from 'tone';

// Sparse but effective sample map (Tone will pitch-shift between samples)
const urls = {
  'A0':  'A0.mp3',
  'C1':  'C1.mp3',
  'D#1': 'Ds1.mp3',
  'F#1': 'Fs1.mp3',
  'A1':  'A1.mp3',
  'C2':  'C2.mp3',
  'D#2': 'Ds2.mp3',
  'F#2': 'Fs2.mp3',
  'A2':  'A2.mp3',
  'C3':  'C3.mp3',
  'D#3': 'Ds3.mp3',
  'F#3': 'Fs3.mp3',
  'A3':  'A3.mp3',
  'C4':  'C4.mp3',
  'D#4': 'Ds4.mp3',
  'F#4': 'Fs4.mp3',
  'A4':  'A4.mp3',
  'C5':  'C5.mp3',
  'D#5': 'Ds5.mp3',
  'F#5': 'Fs5.mp3',
  'A5':  'A5.mp3',
  'C6':  'C6.mp3',
  'D#6': 'Ds6.mp3',
  'F#6': 'Fs6.mp3',
  'A6':  'A6.mp3',
  'C7':  'C7.mp3',
  'D#7': 'Ds7.mp3',
  'F#7': 'Fs7.mp3',
  'A7':  'A7.mp3',
};

export const piano = new Tone.Sampler({
  release: 0.4,           // longer release = more natural decay/pedal feel
  baseUrl: 'https://tonejs.github.io/audio/salamander/',
  urls: urls,
  curve: 'exponential',    // more natural volume curve
  onload: () => console.log('Piano samples loaded'),
  onerror: (err) => console.error('Sample load error:', err),
}).chain(
  new Tone.Reverb({ decay: 1.6, wet: 0.22 }),
  Tone.Destination
);

// Tracks notes deferred by the sustain (pedal). When the pedal is down and
// a note is released we keep its name here so `releasePedal()` can release
// them when the pedal lifts.
const pedalHeldNotes = new Set<string>();

// Release all notes that were held by the pedal.
export function releasePedal() {
  const time = Tone.now();
  pedalHeldNotes.forEach(note => piano.triggerRelease(note, time));
  pedalHeldNotes.clear();
}

// Start Tone.js context (call once on user gesture, e.g., first key press)
export async function startAudioContext() {
  if (Tone.context.state !== 'running') {
    await Tone.start();
    console.log('Tone.js audio context started');
  }
}

export function playNote(note: string, velocity = 0.8) {
  const normalized = note.replace('s', '#');
  // If this note was previously held by the pedal, it's being retriggered
  // so we should remove it from the pedal-held set so releasePedal doesn't
  // accidentally release it later.
  pedalHeldNotes.delete(normalized);
  piano.triggerAttack(normalized, Tone.now(), velocity);
}

export function releaseNote(note: string, pedaled = false) {
  const normalized = note.replace('s', '#');
  if (pedaled) {
    pedalHeldNotes.add(normalized);
    return;
  }
  piano.triggerRelease(normalized, Tone.now());
}

// Chord convenience
export function playChord(notes: string[], velocity = 0.8) {
  const time = Tone.now();
  notes.forEach(note => {
    const normalized = note.replace('s', '#');
    pedalHeldNotes.delete(normalized);
    piano.triggerAttack(normalized, time, velocity);
  });
}

export function releaseChord(notes: string[], pedaled = false) {
  const time = Tone.now();
  if (pedaled) {
    notes.forEach(note => pedalHeldNotes.add(note.replace('s', '#')));
    return;
  }
  notes.forEach(note => {
    const normalized = note.replace('s', '#');
    piano.triggerRelease(normalized, time);
  });
}

// Volume control (in dB)
export function setVolume(db: number) {
  piano.volume.value = db;  // e.g. -8, -12 for softer default
}