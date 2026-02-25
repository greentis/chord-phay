export const NOTE_NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];
const BASE_SCALE = [0, 2, 4, 5, 7, 9, 10, 12, 14, 16, 17, 19, 21]; // Major scale intervals
const BASE_OCTAVE = 4;

interface chordEngineProps {
  chordType: string[];
  tonic: string;
  setChordName: React.Dispatch<React.SetStateAction<string>>;
  omit?: string;
}

export function bestFitChordInversion(chordNotes: string[], key: string): string[] {
  let keyIndex = NOTE_NAMES.indexOf(key) + BASE_OCTAVE * 12; // Convert key to MIDI number for easier comparison
  if (keyIndex >= 9 + BASE_OCTAVE * 12) { // If key is A or B, shift down an octave for better voicing
    keyIndex -= 12;
  }
  let notes = chordNotes.map(note => note.slice(0, -1)); // Remove octave number for indexing
  // console.log(`Initial chord notes (no octaves): ${notes}`); // Debug log
  let chordInversions: string[] = [];
  
  let upper_index = keyIndex;
  let lower_index = keyIndex;
  for (let i = 0; i <= NOTE_NAMES.length * 2; i++) {
    let upper_note = NOTE_NAMES[(keyIndex + i) % 12]
    let lower_note = NOTE_NAMES[(keyIndex - i + 12) % 12]
    let upper_octave = Math.floor((keyIndex + i) / 12);
    let lower_octave = Math.floor((keyIndex - i) / 12);
    if (notes.includes(upper_note) && upper_octave <= 4) {
      upper_index = keyIndex + i;
      notes[notes.indexOf(upper_note)] = "";
      chordInversions.push(upper_note + upper_octave);
      // console.log(`Found upper note: ${upper_note}${upper_octave} at index ${upper_index}`); // Debug log
    }
    if (i === 0) continue; // Don't check the same note twice
    if (notes.includes(lower_note) && lower_octave >= 3) {
      lower_index = keyIndex - i;
      notes[notes.indexOf(lower_note)] = "";
      chordInversions.unshift(lower_note + lower_octave);
      // console.log(`Found lower note: ${lower_note}${lower_octave} at index ${lower_index}`); // Debug log
    }
  }

  if (upper_index - lower_index > 12) { // If the chord is too spread out, invert the lowest note up an octave
    let noteToInvert: string = chordInversions[0];
    for (let note of chordInversions) {
      if (!chordInversions.some(n => n.slice(0, -1) === note.slice(0, -1) && n !== note)) {
        noteToInvert = note;
        break;
      }
    }
    console.log(`Inverting ${noteToInvert} an octave for better voicing`);
    chordInversions = chordInversions.filter(n => n !== noteToInvert);
    const noteIndex = NOTE_NAMES.indexOf(noteToInvert.slice(0, -1)) + parseInt(noteToInvert.slice(-1)) * 12;
    const noteName = noteToInvert.slice(0, -1);
    const noteOctave = parseInt(noteToInvert.slice(-1)) + (noteIndex === upper_index ? -1 : 1);
    chordInversions.push(noteName + noteOctave);
  }
  return chordInversions;
}

export function notesFromChord({chordType, tonic, setChordName, omit}: chordEngineProps): string[] {

  let intervals: number[] = [BASE_SCALE[0], BASE_SCALE[2], BASE_SCALE[4]]; // Start with major triad (1, 3, 5)
  let chordName: string[] = [];

  if (omit === '3') {
    intervals.splice(1, 1); // Remove third
    intervals.push(BASE_SCALE[7]);
  }
  if (omit === '5') {
    intervals.splice(2, 1); // Remove fifth
    intervals.push(BASE_SCALE[7]);
  }

  // Handle chord type modifiers (7, 9, 11, 13, maj, m, dim, aug)
  addInterval(intervals, chordType, chordName);
  tonalizeInterval(intervals, chordType, chordName);

  if (chordType.includes('sharp')) {
    chordName.unshift('♯');
    chordName.unshift(tonic.toUpperCase());
    tonic = NOTE_NAMES[(NOTE_NAMES.indexOf(tonic) + 1) % 12]; // Move up a semitone
  }
  if (chordType.includes('flat')) {
    chordName.unshift('♭');
    chordName.unshift(tonic.toUpperCase());
    tonic = NOTE_NAMES[(NOTE_NAMES.indexOf(tonic) + 11) % 12]; // Move down a semitone
  }
  if (!chordType.includes('sharp') && !chordType.includes('flat')) {
    chordName.unshift(tonic.toUpperCase());
  }

  if (omit === '3' && !chordName.includes('sus2') && !chordName.includes('sus4')) {
    chordName.push('omit3');
  }
  if (omit === '5') {
    chordName.push('omit5');
  }
  setChordName(chordName.join(' '));
  return intervals.map(interval => NOTE_NAMES[(interval + NOTE_NAMES.indexOf(tonic)) % 12] + (BASE_OCTAVE + Math.floor((interval + NOTE_NAMES.indexOf(tonic)) / 12)));
}

function addInterval(interval: number[], chordType: string[], chordName: string[]) {
  if (chordType.includes('7')) {
    interval.push(BASE_SCALE[6]); // minor seventh
    chordName.push('7');
  }
  if (chordType.includes('dim')) return; // Diminished chords don't have extensions beyond the triad
  if (chordType.includes('9')) {
    interval.push(BASE_SCALE[8]); // ninth (octave + major second)
    chordName.push('9');
  }
  if (chordType.includes('11')) {
    interval.push(BASE_SCALE[10]); // eleventh (octave + perfect fourth)
    chordName.push('11');
  }
  if (chordType.includes('13')) {
    interval.push(BASE_SCALE[12]); // thirteenth (octave + major sixth)
    chordName.push('13');
  }
  if (chordType.includes('add6')) {
    interval.push(BASE_SCALE[5]); // sixth (octave + major sixth)
    chordName.push('6');
  }
  return interval;
}

function tonalizeInterval(interval: number[], chordType: string[], chordName: string[]) {
  if(chordType.includes('m')) {
    interval.indexOf(BASE_SCALE[2]) !== -1 && (interval[interval.indexOf(BASE_SCALE[2])] -= 1); // minor third
    chordName.unshift('m');
  }
  else if (chordType.includes('maj')) {
    if (interval.length > 3) {
      interval.indexOf(BASE_SCALE[6]) !== -1 && (interval[interval.indexOf(BASE_SCALE[6])] += 1); // major seventh
      chordName.unshift('maj');
    }
  }
  else if (chordType.includes('dim')) {
    interval.indexOf(BASE_SCALE[2]) !== -1 && (interval[interval.indexOf(BASE_SCALE[2])] -= 1); // diminished third
    interval.indexOf(BASE_SCALE[4]) !== -1 && (interval[interval.indexOf(BASE_SCALE[4])] -= 1); // diminished fifth
    interval.indexOf(BASE_SCALE[6]) !== -1 && (interval[interval.indexOf(BASE_SCALE[6])] -= 1); // diminished seventh
    chordName.unshift('dim');
  }
  else if (chordType.includes('aug')) {
    interval.indexOf(BASE_SCALE[4]) !== -1 && (interval[interval.indexOf(BASE_SCALE[4])] += 1); // augmented fifth
    chordName.unshift('aug');
  }

  if (chordType.includes('sus2')) {
    if (interval.indexOf(BASE_SCALE[2]) === -1) {
      interval.push(BASE_SCALE[2]); // Add major third if not present for sus2
    }
    interval[interval.indexOf(BASE_SCALE[2])] = BASE_SCALE[1]; // sus2
    chordName.unshift('sus2');
  }
  if (chordType.includes('sus4')) {
    if (interval.indexOf(BASE_SCALE[2]) === -1) {
      interval.push(BASE_SCALE[2]); // Add major third if not present for sus4
    }
    interval[interval.indexOf(BASE_SCALE[2])] = BASE_SCALE[3]; // sus4
    chordName.unshift('sus4');
  }

  return interval;
}