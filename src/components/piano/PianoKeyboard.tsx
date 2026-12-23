"use client";

import { motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";

import { NoteDisplay } from "@/components/piano/NoteDisplay";
import { usePiano } from "@/hooks/usePiano";

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

const WHITE_KEYBOARD_KEYS = ["a", "s", "d", "f", "g", "h", "j", "k"] as const;
const BLACK_KEYBOARD_KEYS = ["w", "e", "t", "y", "u"] as const;

interface Note {
  name: string;
  octave: number;
  isBlack: boolean;
  fullName: string;
}

export interface PianoKeyboardProps {
  startOctave?: number;
  octaves?: number;
  onNotePlay?: (note: string) => void;
  highlightedNotes?: string[];
  activeNotes?: string[];
}

function generateNotes(startOctave: number, octaves: number): Note[] {
  const notes: Note[] = [];
  for (let octave = startOctave; octave < startOctave + octaves; octave++) {
    for (const name of NOTE_NAMES) {
      notes.push({
        name,
        octave,
        isBlack: name.includes("#"),
        fullName: `${name}${octave}`,
      });
    }
  }
  return notes;
}

function buildKeyToNoteMap(notes: Note[]): Record<string, string> {
  const map: Record<string, string> = {};
  const whiteNotes = notes.filter((note) => !note.isBlack);

  WHITE_KEYBOARD_KEYS.forEach((key, index) => {
    if (whiteNotes[index]) {
      map[key] = whiteNotes[index].fullName;
    }
  });

  let blackIndex = 0;
  for (const note of notes) {
    if (note.isBlack && BLACK_KEYBOARD_KEYS[blackIndex]) {
      map[BLACK_KEYBOARD_KEYS[blackIndex]] = note.fullName;
      blackIndex++;
    }
  }

  return map;
}

export function PianoKeyboard({
  startOctave = 3,
  octaves = 2,
  onNotePlay,
  highlightedNotes,
  activeNotes,
}: PianoKeyboardProps) {
  const { isLoaded, startNote, stopNote, startAudio } = usePiano();
  const [pressedNotes, setPressedNotes] = useState<Set<string>>(new Set());
  const [currentNote, setCurrentNote] = useState<string | null>(null);
  const hasStartedRef = useRef(false);
  const pressedNotesRef = useRef<Set<string>>(new Set());
  const clearNoteTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isNotePlaying = pressedNotes.size > 0;

  const notes = useMemo(() => generateNotes(startOctave, octaves), [startOctave, octaves]);
  const whiteKeys = useMemo(() => notes.filter((note) => !note.isBlack), [notes]);
  const blackKeys = useMemo(() => notes.filter((note) => note.isBlack), [notes]);
  const keyToNote = useMemo(() => buildKeyToNoteMap(notes), [notes]);
  const totalWhiteKeys = whiteKeys.length;

  const getBlackKeyLeft = useCallback(
    (note: Note): string => {
      const precedingWhiteCount = notes
        .slice(0, notes.indexOf(note))
        .filter((candidate) => !candidate.isBlack).length;
      return `${(precedingWhiteCount / totalWhiteKeys) * 100}%`;
    },
    [notes, totalWhiteKeys],
  );

  const handleNoteOn = useCallback(
    (note: string) => {
      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        startAudio();
      }

      if (clearNoteTimerRef.current) {
        clearTimeout(clearNoteTimerRef.current);
      }
      setCurrentNote(note);

      pressedNotesRef.current = new Set(pressedNotesRef.current).add(note);
      setPressedNotes(new Set(pressedNotesRef.current));
      startNote(note);
      onNotePlay?.(note);
    },
    [startAudio, startNote, onNotePlay],
  );

  const handleNoteOff = useCallback(
    (note: string) => {
      pressedNotesRef.current = new Set(pressedNotesRef.current);
      pressedNotesRef.current.delete(note);
      setPressedNotes(new Set(pressedNotesRef.current));

      if (pressedNotesRef.current.size === 0) {
        clearNoteTimerRef.current = setTimeout(() => {
          setCurrentNote(null);
        }, 400);
      }

      stopNote(note);
    },
    [stopNote],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;
      const note = keyToNote[event.key.toLowerCase()];
      if (note && !pressedNotesRef.current.has(note)) {
        handleNoteOn(note);
      }
    }

    function handleKeyUp(event: KeyboardEvent) {
      const note = keyToNote[event.key.toLowerCase()];
      if (note) {
        handleNoteOff(note);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [keyToNote, handleNoteOn, handleNoteOff]);

  useEffect(() => {
    return () => {
      if (clearNoteTimerRef.current) {
        clearTimeout(clearNoteTimerRef.current);
      }
    };
  }, []);

  const bindPointerEvents = (fullName: string) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      handleNoteOn(fullName);
    },
    onPointerUp: (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      handleNoteOff(fullName);
    },
    onPointerLeave: () => {
      if (pressedNotesRef.current.has(fullName)) {
        handleNoteOff(fullName);
      }
    },
    onPointerCancel: () => handleNoteOff(fullName),
    onContextMenu: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
  });

  return (
    <div className="relative select-none space-y-3" role="region" aria-label="Piano keyboard">
      <NoteDisplay currentNote={currentNote} isNotePlaying={isNotePlaying} />

      <div className="md:hidden">
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns:
              octaves === 1 ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))",
            touchAction: "manipulation",
          }}
        >
          {Array.from({ length: octaves }, (_, index) => startOctave + index).map((octave) => (
            <div key={octave} className="min-w-0" aria-label={`Octave ${octave}`}>
              {notes
                .filter((note) => note.octave === octave)
                .map((key) => {
                  const isPressed = pressedNotes.has(key.fullName);
                  const isHighlighted = highlightedNotes?.includes(key.fullName) ?? false;
                  const isActive = activeNotes?.includes(key.fullName) ?? false;

                  return (
                    <div
                      key={key.fullName}
                      className="relative h-11 w-full border-b border-zinc-300 last:border-b-0"
                    >
                      {key.isBlack ? (
                        <motion.button
                          type="button"
                          aria-label={key.fullName}
                          className="absolute right-1 z-10 h-11 w-[48%] cursor-pointer rounded-md"
                          {...bindPointerEvents(key.fullName)}
                          animate={{
                            x: isPressed ? 2 : 0,
                            backgroundColor: isPressed
                              ? "#9333ea"
                              : isActive
                                ? "#a78bfa"
                                : "#18181b",
                          }}
                          transition={{ duration: 0.1, ease: "easeOut" }}
                          style={{
                            boxShadow: isHighlighted
                              ? "0 0 0 2px #22c55e, 0 0 10px rgba(34,197,94,0.5)"
                              : "0 3px 5px rgba(0,0,0,0.35)",
                          }}
                        >
                          <span className="pointer-events-none text-xs font-semibold text-white">
                            {key.fullName}
                          </span>
                        </motion.button>
                      ) : (
                        <motion.button
                          type="button"
                          aria-label={key.fullName}
                          className="absolute inset-0 h-11 w-full cursor-pointer rounded-sm text-left"
                          {...bindPointerEvents(key.fullName)}
                          animate={{
                            x: isPressed ? 2 : 0,
                            backgroundColor: isPressed
                              ? "#6366f1"
                              : isActive
                                ? "#a5b4fc"
                                : "#f4f4f5",
                          }}
                          transition={{ duration: 0.1, ease: "easeOut" }}
                          style={{
                            border: "1px solid #d4d4d8",
                            boxShadow: isHighlighted
                              ? "inset 0 0 0 2px #22c55e, 0 0 10px rgba(34,197,94,0.45)"
                              : "inset 0 -2px 3px rgba(0,0,0,0.08)",
                          }}
                        >
                          <span className="pointer-events-none px-2 text-xs font-semibold text-zinc-700">
                            {key.fullName}
                          </span>
                        </motion.button>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </div>

      <div className="hidden md:block" style={{ touchAction: "manipulation" }}>
        <div className="relative flex h-[180px] w-full">
          {whiteKeys.map((key) => {
            const isPressed = pressedNotes.has(key.fullName);
            const isHighlighted = highlightedNotes?.includes(key.fullName) ?? false;
            const isActive = activeNotes?.includes(key.fullName) ?? false;

            return (
              <motion.button
                type="button"
                aria-label={key.fullName}
                key={key.fullName}
                className="relative min-w-0 flex-1 cursor-pointer"
                {...bindPointerEvents(key.fullName)}
                animate={{
                  y: isPressed ? 2 : 0,
                  backgroundColor: isPressed ? "#6366f1" : isActive ? "#a5b4fc" : "#f4f4f5",
                }}
                transition={{ duration: 0.1, ease: "easeOut" }}
                style={{
                  border: "1px solid #d4d4d8",
                  borderBottomLeftRadius: 6,
                  borderBottomRightRadius: 6,
                  boxShadow: isHighlighted
                    ? "inset 0 0 0 2px #22c55e, 0 0 12px rgba(34,197,94,0.5)"
                    : "inset 0 -2px 4px rgba(0,0,0,0.1)",
                }}
              >
                <span className="pointer-events-none absolute inset-x-0 bottom-2 text-xs font-medium text-zinc-500">
                  {key.fullName}
                </span>
              </motion.button>
            );
          })}

          {blackKeys.map((key) => {
            const isPressed = pressedNotes.has(key.fullName);
            const isHighlighted = highlightedNotes?.includes(key.fullName) ?? false;
            const isActive = activeNotes?.includes(key.fullName) ?? false;

            return (
              <motion.button
                type="button"
                aria-label={key.fullName}
                key={key.fullName}
                className="absolute z-10 cursor-pointer"
                {...bindPointerEvents(key.fullName)}
                style={{
                  left: getBlackKeyLeft(key),
                  transform: "translateX(-50%)",
                  width: `${(100 / totalWhiteKeys) * 0.62}%`,
                  height: 108,
                  borderBottomLeftRadius: 4,
                  borderBottomRightRadius: 4,
                  boxShadow: isHighlighted
                    ? "0 0 0 2px #22c55e, 0 0 12px rgba(34,197,94,0.5)"
                    : "0 3px 6px rgba(0,0,0,0.3)",
                }}
                animate={{
                  y: isPressed ? 2 : 0,
                  backgroundColor: isPressed ? "#9333ea" : isActive ? "#a78bfa" : "#18181b",
                }}
                transition={{ duration: 0.1, ease: "easeOut" }}
              >
                <span className="pointer-events-none text-xs font-medium text-white/80">
                  {key.fullName}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {!isLoaded && (
        <div className="absolute inset-x-0 -bottom-6 text-center text-xs text-zinc-500">
          Loading audio engine...
        </div>
      )}
    </div>
  );
}
