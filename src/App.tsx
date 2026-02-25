import { useState, useEffect, useMemo } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import IconButton from '@mui/material/IconButton';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { lightTheme, darkTheme, getTheme } from './theme';

import PianoKeyboard from './components/PianoKeyboard';
import KeyboardListener from './components/KeyboardListener';
import { startAudioContext, playNote, releaseNote, playChord, releaseChord } from './utils/audio';
import { NOTE_NAMES } from './utils/chordEngine';
import { Box } from '@mui/material';

// ────────────────────────────────────────────────
// Main App Component
// ────────────────────────────────────────────────

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  const theme = useMemo(
    () => getTheme(darkMode),
    [darkMode]
  )

  const [mode, setMode] = useState<'piano' | 'chord' | 'mixed'>('chord');
  const [activeNotes, setActiveNotes] = useState<Set<string>>(new Set()); // For sustain tracking
  const [chordName, setChordName] = useState(''); // For displaying detected chord in chord mode
  

  const [key, setKey] = useState('C');
  const [omit, setOmit] = useState(''); // For chord mode omission tracking
  const [pedalOn, setPedalOn] = useState(false); // For sustain pedal tracking

  // Mouse / touch support on piano keys
  const handleNotePress = (note: string) => {
    startAudioContext();
    if (!activeNotes.has(note)) {
      playNote(note, 0.85);
      setActiveNotes((prev) => new Set([...prev, note]));
    }
  };

  const handleNoteRelease = (note: string) => {
    if (activeNotes.has(note)) {
      releaseNote(note, pedalOn);
      setActiveNotes((prev) => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom align="center">
        Chord Phay
      </Typography>

      {/* Keyboard listener — invisible but active */}
      <KeyboardListener
        mode={mode} setMode={setMode}
        activeNotes={activeNotes} setActiveNotes={setActiveNotes}
        chordName={chordName} setChordName={setChordName}
        pedalOn={pedalOn} setPedalOn={setPedalOn}
        selectedKey={key}
        omit={omit} setOmit={setOmit}
      />

      {/* Piano keyboard */}
      <PianoKeyboard
        activeNotes={activeNotes}
        pedalOn={pedalOn} setPedalOn={setPedalOn}
        onNotePress={handleNotePress}
        onNoteRelease={handleNoteRelease}
      />

      

      <ToggleButtonGroup
        value={key}
        exclusive
        onChange={(_, newKey) => { if (newKey !== null) setKey(newKey); }}
        aria-label="Key"
        sx={{ display: 'flex', justifyContent: 'center', mt: 4, color: theme.palette.text.primary}}
      >
        {NOTE_NAMES.map((note) => (
          <ToggleButton key={note} value={note} color="primary" sx={{ minWidth: 60, mx: 0.5, borderWidth: 2, margin: 0 }}>
            <Typography variant="h5" >{note.replace('s', '♯')}</Typography>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {/* Example: show current mode */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, borderRadius: 1, p: 1 }}>
        <Typography variant="h6" align="center" sx={{ mt: 2 }}>
          Mode: {mode.toUpperCase()}
        </Typography>
      </Box>

      {/* Example: show current chord in chord mode */}
      {mode !== 'piano' && chordName && (
        <Typography variant="h4" align="center" sx={{ mt: 3 }}>
          {chordName}
        </Typography>
      )}
    </Container>

      {/* Example toggle in AppBar or header */}
      <IconButton
        onClick={() => setDarkMode((prev) => !prev)}
        color="inherit"
        aria-label="toggle dark mode"
        sx={{ position: 'fixed', top: 16, right: 16 }}
      >
        {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
      </IconButton>
    </ThemeProvider>
  );
};