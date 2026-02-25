import React, { useMemo } from 'react';
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import './PianoKeyboard.css'
import { Typography } from '@mui/material';

const OCTAVES = 3;

interface PianoKeyProps {
  note: string;
  isBlack: boolean;
  isHighlighted: boolean;
  onNotePress: (note: string) => void;
  onNoteRelease: (note: string) => void;
}

const PianoKey: React.FC<PianoKeyProps> = ({ note, isBlack, isHighlighted, onNotePress, onNoteRelease }) => {
  const theme = useTheme();

  const keyStyle = {
    backgroundColor: isHighlighted ? (isBlack ? theme.palette.success.dark : theme.palette.success.light)
    : (isBlack ? theme.palette.grey[900] : theme.palette.common.white),
    border: `1px solid ${theme.palette.grey[800]}`,
    borderRadius: isBlack ? '0 0 4px 4px' : '0 0 8px 8px',
    boxShadow: isHighlighted ? `0 0 12px ${theme.palette.success.main}80` : 'none',
  };

  return (
    <Box
      className={`piano-key ${isBlack ? 'black' : 'white'}`}
      sx={keyStyle}
      onMouseDown={() => onNotePress(note)}
      onMouseUp={() => onNoteRelease(note)}
      onMouseLeave={() => onNoteRelease(note)} // Handle case where mouse leaves key while pressed
      role="button"
      aria-label={`Play note ${note}`}
    >
      <span className="note-label">{note}</span>
    </Box>
  );
}

interface PianoKeyboardProps {
  activeNotes: Set<string>;
  pedalOn: boolean;
  setPedalOn: (on: boolean) => void;
  onNotePress?: (note: string) => void;
  onNoteRelease?: (note: string) => void;
  width?: number | string;
}

const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  activeNotes,
  pedalOn, setPedalOn,
  onNotePress,
  onNoteRelease,
  width = '100%'
  }) => {
    const theme = useTheme();

    const keys = useMemo(() => {
      const notes = [];
      const baseOctave = 3;
      const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

      // Format: C3, C#3, D3, D#3, ..., B4 for 2 octaves
      for (let octave = baseOctave; octave <= baseOctave + OCTAVES - 1; octave ++){
        for (const name of noteNames) {
          const note = name.includes('#') ? `${name.slice(0, -1)}s${octave}` : `${name}${octave}`;
          notes.push({
            note,
            display: name.replace('#', '♯') + octave,
            isBlack: name.includes('#'),
            octave,
          });
        }
      }

    return notes;
  }, []);

  return (
    <Box
      sx={{
        position: 'relative',
        width, 
        maxWidth: 780,
        margin: '0 auto',
        userSelect: 'none',
        background: theme.palette.background.paper,
        borderRadius: 2,
        padding: '0 16px 4px',
        overflow: 'hidden',
        boxShadow: 3,
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        gap: 1
      }}
    >
      <div className="piano-container">
        {keys.map(({ note, isBlack }) => (
          <PianoKey
            key={note}
            note={note}
            isBlack={isBlack}
            isHighlighted={activeNotes.has(note)}
            onNotePress={onNotePress || (() => {})}
            onNoteRelease={onNoteRelease || (() => {})}
          />
        ))}
      </div>

      <Box 
        className="pedal-indicator"
        sx={{ backgroundColor: pedalOn ? theme.palette.grey[700]: theme.palette.grey[800] }}
        onClick={() => setPedalOn(!pedalOn)}
      >
        <Typography variant="subtitle1" align="center" sx={{opacity: pedalOn ? 1 : 0.5}}>
          {pedalOn ? 'Pedal On' : 'Pedal Off'}
        </Typography>
      </Box>
    </Box>
  );
};

export default PianoKeyboard;