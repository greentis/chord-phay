# React + TypeScript + Vite

***Run by npx vite in the root folder***

This web server provides a simple interfaces to play piano chords

Chord modifier supported:
- major
- minor
- diminish
- augmented
- sus2
- sus4
- add7
- add9
- add11
- add13

**Chord Modifiers can be added with any combinations!**

## Special Features
1. Piano Control over 3 Octaves
2. Chord Mixing
2. Automatic chord Inversion to root note
3. Automatic Pedal Switching
4. Chord Mode mixing traditional keyboard playing

## Default Keybind

Below are the default keybindings used by the app. Keys are case-insensitive.

### Chord Mode — Root & Modifiers

Root keys: press letter keys `a`–`g` to choose a chord root (in Chord mode).

Modifiers (press together with a root):

```
2       → sus2
4       → sus4
6       → add6
7 / ␣  → 7 (add7)
9       → 9 (add9)
-       → 11
=       → 13
.       → flat
,       → sharp
/       → dim
alt     → aug
control → maj
shift   → m (minor)
```

Notes: both `space` and literal space are treated as the `7` modifier.

### Piano Mode — Default Piano Keymap

The default piano keymap (3 octave coverage) maps computer keys to notes:

```
Lower octave (C3–B3):
z → C3,  s → Cs3, x → D3,  d → Ds3, c → E3,  v → F3,
g → Fs3, b → G3,  h → Gs3, n → A3,  j → As3, m → B3

Middle / next keys:
, → C4,  l → Cs4, . → D4,  ; → Ds4, / → E4

Upper octave / extended:
tab → G3, 1 → Gs3, q → A3, 2 → As3, w → B3, e → C4,
4 → Cs4, r → D4, 5 → Ds4, t → E4, y → F4, 7 → Fs4,
u → G4, 8 → Gs4, i → A4, 9 → As4, o → B4,
p → C5, - → Cs5, [ → D5, = → Ds5, ] → E5, \ → F5
```

### Mixed Mode

When in Mixed mode, some keys act as piano notes and others as chord shortcuts.

Mixed-mode piano notes (key → note):
```
q → Gs3, a → A3, w → As3, s → B3, d → C4, r → Cs4, f → D4,
t → Ds4, g → E4, h → F4, u → Fs4, j → G4, i → Gs4, k → A4,
o → As4, l → B4, ; → C5, [ → Cs5, ' → D5, ] → Ds5
```

Mixed-mode chord keys (key → chord letter):
```
z → a, x → b, c → c, v → d, b → e, n → f, m → g
```

### Controls

```
Enter    → Toggle Mode
Tab      → Toggle Omit
CapsLock → Toggle Pedal
```

If you want the keybinds changed, edit `src/utils/keybinds.ts`.