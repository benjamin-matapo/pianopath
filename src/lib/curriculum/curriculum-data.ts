import type { Lesson, Module } from "@/types/database";

export type LessonContentJson = { sections: LessonSection[] };

export type LessonSection =
  | TheorySection
  | InteractiveSection
  | SongSection
  | ExerciseSection;

export interface TheorySection {
  type: "theory";
  title: string;
  body: string;
  imageHint?: string;
}

export interface InteractiveSection {
  type: "interactive";
  title: string;
  description: string;
  targetNotes: string[];
  highlights: string[];
  instructions: string;
}

export interface SongSection {
  type: "song";
  title: string;
  composer: string;
  notes: string[];
  noteDurations: string[];
  targetNotes: string[];
  bpm: number;
}

export interface ExerciseSection {
  type: "exercise";
  title: string;
  description: string;
  noteSequence: string[];
  targetNotes: string[];
  requiredAccuracy: number;
}

export interface ModuleWithLessons extends Module {
  lessons: LessonWithContent[];
}

export interface LessonWithContent extends Omit<Lesson, "content_json"> {
  content: LessonContentJson;
}

function mod(
  id: string,
  index: number,
  title: string,
  description: string,
  color: string,
  icon: string,
): Module {
  return {
    id,
    title,
    description,
    order_index: index,
    color_hex: color,
    icon_name: icon,
    created_at: "",
  };
}

function lesson(
  id: string,
  slug: string,
  title: string,
  description: string,
  order: number,
  moduleId: string,
  difficulty: "beginner" | "intermediate" | "advanced" | "expert",
  mins: number,
  type: "theory" | "interactive" | "song" | "exercise",
  content: LessonContentJson,
): LessonWithContent {
  return {
    id,
    slug,
    title,
    description,
    order_index: order,
    module_id: moduleId,
    difficulty,
    estimated_minutes: mins,
    lesson_type: type,
    is_published: true,
    created_at: "",
    updated_at: "",
    content,
  };
}

function theory(
  title: string,
  body: string,
  imageHint?: string,
): TheorySection {
  return { type: "theory", title, body, imageHint };
}

function interactive(
  title: string,
  description: string,
  targetNotes: string[],
  instructions: string,
): InteractiveSection {
  return {
    type: "interactive",
    title,
    description,
    targetNotes,
    highlights: targetNotes,
    instructions,
  };
}

function exercise(
  title: string,
  description: string,
  noteSequence: string[],
  requiredAccuracy = 0.7,
): ExerciseSection {
  return {
    type: "exercise",
    title,
    description,
    noteSequence,
    targetNotes: Array.from(new Set(noteSequence)),
    requiredAccuracy,
  };
}

function resources(markdown: string): string {
  return markdown ? `\n\n### Resources\n\n${markdown}` : "";
}

function dayLesson(
  day: number,
  moduleId: string,
  title: string,
  focus: string,
  tasks: string[],
  links: string,
  extraSection?: LessonSection,
): LessonWithContent {
  const taskList = tasks.map((task) => `- ${task}`).join("\n");
  const sections: LessonSection[] = [
    theory(
      `Day ${day}: ${title}`,
      `**Focus:** ${focus}\n\nComplete this 20-minute practice block:\n\n${taskList}${resources(links)}`,
      "practice-plan",
    ),
  ];
  if (extraSection) sections.push(extraSection);

  return lesson(
    `l-${moduleId}-${day}`,
    `28-day-day-${day}`,
    `Day ${day}: ${title}`,
    `${focus} - 20 minute practice plan`,
    day - 1,
    moduleId,
    day <= 7 ? "intermediate" : day <= 21 ? "intermediate" : "advanced",
    20,
    extraSection?.type === "song" ? "song" : extraSection?.type === "exercise" ? "exercise" : "theory",
    { sections },
  );
}

const R = {
  posture:
    "- [Piano posture lesson](https://app.hoffmanacademy.com/lessons/piano/piano-posture-d-journey/video/) — Hoffman Academy",
  staff:
    "- [How to Read Music: the Grand Staff](https://www.youtube.com/watch?v=5QL__ryn0js)",
  metro:
    "- [Online metronome](https://metronome.soundbrenner.com/) — Soundbrenner",
  hanon:
    "- [Hanon: The Original Exercises](https://app.hoffmanacademy.com/lessons/piano/hanon-the-original-exercises/video/) — Hoffman Academy",
  ode:
    "- [How to Play Ode to Joy](https://www.youtube.com/watch?v=NDe9tdHeS1U) — Hoffman Academy",
  minuet:
    "- [Bach Minuet in G beginner lesson](https://www.youtube.com/watch?v=tSjvIGY2j7c)",
  imslp:
    "- [Minuet in G score](https://imslp.org/wiki/Minuet_in_G_major_%28Pezold,_Christian%29) — IMSLP",
  rhythm:
    "- [Rhythm Made Easy](https://www.youtube.com/playlist?list=PLGOyFbrsO-Nkg_ZbV86mL9WBffRq8X6Q-) — Ross the Music Teacher",
  cof:
    "- [The Circle of Fifths Explained](https://www.youtube.com/watch?v=AtofrJwqFXk)",
  inv:
    "- [Beginner's Guide to Chord Inversions](https://www.youtube.com/watch?v=KU4YLMlN5hk)",
  sev:
    "- [7th Chords for Piano: Complete Guide](https://pianowithjonny.com/piano-lessons/7th-chords-for-piano-the-complete-guide/) — Piano With Jonny",
  prog:
    "- [Four Chord Songs and I-V-vi-IV Progressions](https://www.youtube.com/watch?v=METooqMWxPE)",
  lh:
    "- [Left Hand Piano Accompaniment Patterns](https://www.youtube.com/watch?v=fceTpP5J5WE)",
  gym:
    "- [Gymnopedie No. 1 easy tutorial](https://www.youtube.com/watch?v=7c_31O0aoXo)",
  let:
    "- [Let It Be very easy tutorial](https://www.youtube.com/watch?v=IS1Ljub9izw)",
  minor:
    "- [Natural, Harmonic and Melodic Minor Scales](https://www.youtube.com/watch?v=Q7WqKpD7w4Q)",
  pedal:
    "- [How to Use the Sustain Pedal](https://www.youtube.com/watch?v=9ZItxWjEF7Q) — Bitesize Piano",
  fur:
    "- [Fur Elise opening A section](https://www.youtube.com/watch?v=w0LKDWL7Kyo) — Hoffman Academy",
  canon:
    "- [Canon in D easiest version](https://www.youtube.com/watch?v=o5cCNgxpTp0)",
  blues:
    "- [12-bar blues](https://app.hoffmanacademy.com/lessons/piano/12-bar-blues/video/) — Hoffman Academy",
  river:
    "- [River Flows in You, step by step](https://www.youtube.com/watch?v=gr5QyDSJNao)",
  moon:
    "- [Moonlight Sonata opening](https://www.youtube.com/watch?v=H_cwqfv-fU4)",
  improv:
    "- [Improv for Beginners](https://www.youtube.com/watch?v=k1N4UA5y5kE) — Pianote",
  ear:
    "- [Ear Training: intervals and chords](https://www.musicca.com/ear-training-for-piano)",
};

export const CURRICULUM: ModuleWithLessons[] = [
  {
    ...mod("mod-1", 0, "Foundations", "Posture, hand position, note names, and first notes",
      "#6366f1", "book-open"),
    lessons: [
      lesson("l-1-1", "welcome-to-piano", "Welcome to the Piano",
        "Learn keyboard layout and proper posture", 0, "mod-1", "beginner", 5, "theory", {
          sections: [
            theory("The Piano Keyboard",
              "The white keys are natural notes and the black keys are sharps and flats. Middle C is the C nearest the center of the keyboard, immediately left of a group of two black keys.",
              "piano-layout"),
            theory("Proper Posture",
              "Sit tall with feet flat, wrists level, elbows slightly forward, shoulders relaxed, and fingers curved.",
              "posture"),
          ],
        }),
      lesson("l-1-2", "finding-middle-c", "Finding Middle C",
        "Locate middle C and play with the right thumb", 1, "mod-1", "beginner", 8, "interactive", {
          sections: [
            interactive("Find Middle C", "Press C4 with your right thumb.",
              ["C4"], "Look for C immediately left of a pair of black keys."),
            interactive("Neighbors", "Play D4 and E4.",
              ["D4", "E4"], "Use fingers 2 and 3 after C."),
          ],
        }),
      lesson("l-1-3", "cde-finger-exercise", "C-D-E Finger Exercise",
        "Build independent finger movement", 2, "mod-1", "beginner", 10, "exercise", {
          sections: [
            exercise("Five-Finger Pattern",
              "Ascend C through G, then reverse.",
              ["C4", "D4", "E4", "F4", "G4", "F4", "E4", "D4", "C4"]),
          ],
        }),
    ],
  },
  {
    ...mod("mod-2", 1, "Rhythm & Reading", "Grand staff, note values, counting, and sight-reading",
      "#a855f7", "metronome"),
    lessons: [
      lesson("l-2-1", "note-values", "Note Values",
        "Whole, half, quarter, and eighth notes", 0, "mod-2", "beginner", 10, "theory", {
          sections: [
            theory("Counting a Beat",
              "Whole notes last four beats, half notes two, quarter notes one, and eighth notes are paired in one beat. Count '1 2 3 4', '1-and 2-and', and add rests aloud."),
            exercise("Simple Rhythm",
              "Play C4 in quarter, half, and whole-note patterns.",
              ["C4", "C4", "C4", "C4", "C4", "C4"], 0.65),
          ],
        }),
      lesson("l-2-2", "four-four-time", "Playing in 4/4 Time",
        "Play simple melodies in common time", 1, "mod-2", "beginner", 12, "song", {
          sections: [{
            type: "song",
            title: "Hot Cross Buns",
            composer: "Traditional",
            notes: ["E4", "D4", "C4", "E4", "D4", "C4", "C4", "C4", "C4", "C4", "D4", "D4", "D4", "D4", "E4", "D4", "C4"],
            noteDurations: ["4n", "4n", "2n", "4n", "4n", "2n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "2n"],
            targetNotes: ["C4", "D4", "E4"],
            bpm: 90,
          }],
        }),
      lesson("l-2-3", "grand-staff", "Reading the Grand Staff",
        "Treble G, bass F, middle C, and ledger lines", 2, "mod-2", "beginner", 15, "theory", {
          sections: [
            theory("Landmark Notes",
              "Treble clef is anchored on G. Bass clef is anchored on F. Middle C sits on one leger line between the treble and bass staffs."),
            interactive("Treble G and Bass F",
              "Practice the two clef landmarks.", ["G4", "F3"],
              "Read G in treble position and F in bass position."),
          ],
        }),
    ],
  },
  {
    ...mod("mod-3", 2, "Five-Finger to Full Scales", "C, G, D, F major and one-octave scales",
      "#ec4899", "git-fork"),
    lessons: [
      lesson("l-3-1", "c-major-five", "C Major Five-Finger Pattern",
        "Learn C position", 0, "mod-3", "beginner", 8, "interactive", {
          sections: [interactive("C Position",
            "Place your thumb on C4 and play C-D-E-F-G.",
            ["C4", "D4", "E4", "F4", "G4"],
            "Keep the wrist relaxed and thumb in.")],
        }),
      lesson("l-3-2", "g-major-five", "G Major Five-Finger Pattern",
        "Learn G position", 1, "mod-3", "beginner", 8, "interactive", {
          sections: [interactive("G Position",
            "G A B C D with F-sharp where needed.",
            ["G3", "A3", "B3", "C4", "D4", "F#4"],
            "Notice F-sharp in G major.")],
        }),
      lesson("l-3-3", "c-major-scale", "C Major Scale",
        "One-octave scale ascending and descending", 2, "mod-3", "intermediate", 12, "exercise", {
          sections: [exercise("C Major Scale",
            "Play C-D-E-F-G-A-B-C-B-A-G-F-E-D-C.",
            ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "B4", "A4", "G4", "F4", "E4", "D4", "C4"])],
        }),
      lesson("l-3-4", "g-major-scale", "G Major Scale",
        "One-octave scale with F-sharp", 3, "mod-3", "intermediate", 12, "interactive", {
          sections: [interactive("G Major Scale",
            "G-A-B-C-D-E-F#-G.",
            ["G3", "A3", "B3", "C4", "D4", "E4", "F#4", "G4"],
            "Keep F-sharp black-key orientation clear.")],
        }),
      lesson("l-3-5", "d-f-five-finger", "D and F Major Positions",
        "Map key signatures and finger patterns", 4, "mod-3", "intermediate", 15, "theory", {
          sections: [
            theory("D and F Major",
              "D major uses F-sharp and C-sharp. F major uses B-flat. Learn the pattern, then practice both hands slowly."),
            exercise("Key-Pattern Warm-up",
              "Play D E F#, then F G A B-flat.",
              ["D4", "E4", "F#4", "F4", "G4", "A4", "A#4"]),
          ],
        }),
    ],
  },
  {
    ...mod("mod-4", 3, "Chords & Harmony", "Triads, major/minor chords, inversions, sevenths, and progressions",
      "#f97316", "layers"),
    lessons: [
      lesson("l-4-1", "what-is-a-chord", "What Is a Chord?",
        "Triads and major versus minor", 0, "mod-4", "intermediate", 10, "theory", {
          sections: [
            theory("Building a Triad",
              "A triad stacks a root, third, and fifth. C major is C-E-G; C minor is C-E-flat-G."),
            interactive("C Major Triad",
              "Press C4, E4, and G4 together.",
              ["C4", "E4", "G4"], "Use fingers 1, 3, and 5."),
          ],
        }),
      lesson("l-4-2", "c-major-chord", "C Major Chord",
        "Play C-E-G as a block chord", 1, "mod-4", "intermediate", 8, "interactive", {
          sections: [interactive("C Major Block Chord",
            "Hold C-E-G, then release together.",
            ["C4", "E4", "G4"], "Keep the hand rounded.")],
        }),
      lesson("l-4-3", "chord-progression", "I-IV-V-I",
        "Cadences in C major", 2, "mod-4", "intermediate", 15, "song", {
          sections: [{
            type: "song", title: "I-IV-V-I", composer: "Exercise",
            notes: ["C4", "E4", "G4", "F4", "A4", "C5", "G4", "B4", "D5", "C4", "E4", "G4"],
            noteDurations: ["2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n"],
            targetNotes: ["C4", "E4", "G4", "F4", "A4", "C5", "G4", "B4", "D5"], bpm: 80,
          }],
        }),
      lesson("l-4-4", "chord-inversions", "Chord Inversions",
        "Root, first inversion, and second inversion", 3, "mod-4", "intermediate", 18, "theory", {
          sections: [
            theory("Inversion",
              "A chord is in root position when the root is lowest. Move the root above the fifth for first inversion, and the third above the root for second inversion."),
            exercise("C and F Inversions",
              "Play each chord shape smoothly.",
              ["C4", "E4", "G4", "E4", "G4", "C5", "G4", "C5", "E5",
               "F4", "A4", "C5", "A4", "C5", "F5"]),
          ],
        }),
      lesson("l-4-5", "seventh-chords", "Seventh Chords",
        "Major 7, minor 7, and dominant 7", 4, "mod-4", "advanced", 20, "exercise", {
          sections: [
            exercise("Seventh Chord Voicings",
              "Build Cmaj7, Cmin7, and G7.",
              ["C4", "E4", "G4", "B4", "C4", "D#4", "G4", "A#4", "G3", "B3", "D4", "F4"]),
          ],
        }),
    ],
  },
  {
    ...mod("mod-5", 4, "28-Day Week 1: Foundations", "Grand staff, rhythm, Ode to Joy, and Minuet in G",
      "#06b6d4", "calendar"),
    lessons: [
      dayLesson(1, "mod-5", "Set up, sit right, meet the grand staff", "Posture, landmark notes",
        ["3m C major five-finger pattern", "5m posture and hand-shape video", "6m find middle C, treble G and bass F", "4m C major scale with metronome at 60", "2m record one thing to fix tomorrow"],
        `${R.posture}\n${R.staff}\n${R.metro}`,
        exercise("C Major Warm-up", "Relaxed C-major pattern.",
          ["C4", "D4", "E4", "F4", "G4", "F4", "E4", "D4", "C4"])),
      dayLesson(2, "mod-5", "Counting rhythm", "Crotchets, quavers, and rests",
        ["3m G major scale hands together", "7m clap crotchets, quavers and rests aloud", "6m read notes above and below the staff", "4m play a single note in simple rhythms"],
        `${R.rhythm}\n${R.metro}`),
      dayLesson(3, "mod-5", "Independent fingers, first melody", "Hanon and Ode to Joy",
        ["3m five-finger patterns", "7m Hanon No. 1 hands separate", "6m learn Ode to Joy right hand", "4m D major scale hands together"],
        `${R.hanon}\n${R.ode}`,
        {
          type: "song", title: "Ode to Joy", composer: "Ludwig van Beethoven",
          notes: ["E4", "E4", "F4", "G4", "G4", "F4", "E4", "D4", "C4", "C4", "D4", "E4", "E4", "D4", "D4"],
          noteDurations: ["4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "2n"],
          targetNotes: ["C4", "D4", "E4", "F4", "G4"], bpm: 100,
        }),
      dayLesson(4, "mod-5", "Key signatures", "Circle of fifths",
        ["3m C and G major scales", "7m identify sharps and flats", "6m add Ode to Joy left hand", "4m sight-read four bars"],
        `${R.cof}\n${R.ode}`),
      dayLesson(5, "mod-5", "Minuet in G, first half", "Two hands and hand shifts",
        ["3m Hanon No. 1", "4m F major scale", "10m learn the first Minuet section in chunks", "3m sight-read four bars"],
        `${R.minuet}\n${R.imslp}`),
      dayLesson(6, "mod-5", "Minuet in G, second half", "Practice in chunks",
        ["3m C, G and D major scales", "5m apply chunking", "10m learn the second section", "2m play the full piece slowly"],
        `${R.minuet}\n${R.imslp}`),
      dayLesson(7, "mod-5", "Checkpoint 1", "Scales, Ode to Joy, and Minuet",
        ["3m Hanon No. 1", "5m C, G, D and F scales at 72 BPM", "5m Ode to Joy hands together", "5m full Minuet and record it", "2m identify the two shakiest bars"],
        R.metro),
    ],
  },
  {
    ...mod("mod-6", 5, "28-Day Week 2: Chords & Left Hand", "Inversions, sevenths, broken chords, and lead sheets",
      "#8b5cf6", "music"),
    lessons: [
      dayLesson(8, "mod-6", "Chord inversions", "Root, first, and second inversion",
        ["3m C and G scales", "8m play C, F and G inversions", "6m voice-lead C-F-G", "3m review Minuet"],
        R.inv,
        exercise("Inversion Drill",
          "Move through C, F and G triads.",
          ["C4", "E4", "G4", "F4", "A4", "C5", "G3", "B3", "D4"])),
      dayLesson(9, "mod-6", "Inversions in more keys", "Major and minor triads",
        ["3m D major scale", "7m D, A and E major/minor inversions", "6m run the inversion drill", "4m identify major versus minor by ear"],
        `${R.inv}\n${R.ear}`),
      dayLesson(10, "mod-6", "Seventh chords", "Major 7, minor 7, and dominant 7",
        ["3m F major scale", "8m build 7th chords on C, G and F", "6m play I-IV-V7-I", "3m review inversions"],
        R.sev,
        exercise("Seventh Chord Shapes",
          "Build Cmaj7, Cmin7 and G7.",
          ["C4", "E4", "G4", "B4", "C4", "D#4", "G4", "A#4", "G3", "B3", "D4", "F4"])),
      dayLesson(11, "mod-6", "Four-chord songs", "I-V-vi-IV",
        ["3m warm-up scales", "7m play I-V-vi-IV in C, G and D", "6m use broken-chord left hand", "4m learn Gymnopedie bars 1-4"],
        `${R.prog}\n${R.gym}`,
        interactive("Four-Chord Progression",
          "Play C-G-Am-F in block chords.",
          ["C4", "G3", "A3", "F3"], "Voice-lead through the progression.")),
      dayLesson(12, "mod-6", "Left-hand patterns", "Broken chords, Alberti, and octaves",
        ["3m Hanon left hand", "7m try patterns over C-G-Am-F", "7m Gymnopedie bars 1-8", "3m play Ode to Joy with left-hand chords"],
        `${R.lh}\n${R.gym}`),
      dayLesson(13, "mod-6", "Lead sheets and Let It Be", "Melody plus chord symbols",
        ["3m C and G scales", "6m read block chords from symbols", "8m learn Let It Be first section", "3m sight-read four bars"],
        R.let,
        {
          type: "song", title: "Let It Be (simplified)", composer: "John Lennon / Paul McCartney",
          notes: ["C4", "G3", "A3", "F3", "C4", "G3", "A3", "F3"],
          noteDurations: ["2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n"],
          targetNotes: ["C4", "G3", "A3", "F3"], bpm: 72,
        }),
      dayLesson(14, "mod-6", "Checkpoint 2", "Progressions, Gymnopedie, and Let It Be",
        ["3m Hanon No. 1", "5m I-V-vi-IV in C, G, D and F", "5m Gymnopedie first section", "5m Let It Be first section", "2m record and review"],
        R.metro),
    ],
  },
  {
    ...mod("mod-7", 6, "28-Day Week 3: Minor, Pedal & Expression", "Minor scales, sustain pedal, Fur Elise, and Canon",
      "#10b981", "volume-2"),
    lessons: [
      dayLesson(15, "mod-7", "Minor scales", "Natural, harmonic, and melodic",
        ["3m A minor five-finger pattern", "8m play A minor forms", "6m pair relative major/minor keys", "3m find the Fur Elise E-D-sharp motif"],
        `${R.minor}\n${R.fur}`),
      dayLesson(16, "mod-7", "The sustain pedal", "Clean legato pedalling",
        ["3m A minor scale", "8m change pedal after each chord", "6m Gymnopedie with pedal", "3m C-F-G-C with clean changes"],
        `${R.pedal}\n${R.gym}`),
      dayLesson(17, "mod-7", "Fur Elise, first phrase", "The rocking motif",
        ["3m A minor scale", "5m drill E-D-sharp motif", "10m learn opening phrase hands separately and together", "2m add pedal on long notes"],
        R.fur,
        {
          type: "song", title: "Fur Elise opening", composer: "Ludwig van Beethoven",
          notes: ["E5", "D#5", "E5", "D#5", "E5", "B4", "D5", "C5", "A4"],
          noteDurations: ["8n", "8n", "8n", "8n", "8n", "4n", "4n", "4n", "2n"],
          targetNotes: ["E5", "D#5", "B4", "D5", "C5", "A4"], bpm: 72,
        }),
      dayLesson(18, "mod-7", "Fur Elise, A section", "Dynamics and shape",
        ["3m A minor harmonic scale", "4m practice soft, loud and crescendo", "10m learn the rest of A section", "3m play A section slowly"],
        R.fur),
      dayLesson(19, "mod-7", "Canon in D", "Syncopation and looping accompaniment",
        ["3m D major scale", "6m tap syncopated patterns", "6m learn repeated left-hand loop", "5m play the first melody"],
        R.canon),
      dayLesson(20, "mod-7", "Canon hands together", "Compound 6/8 metre",
        ["3m D and A major scales", "4m clap in 6/8", "10m join the first section hands together", "3m revisit Fur Elise"],
        R.canon),
      dayLesson(21, "mod-7", "Checkpoint 3", "Minor scales, Fur Elise, and Canon",
        ["3m Hanon No. 1", "5m A, E and D minor natural/harmonic", "5m Fur Elise A section", "5m Canon first section", "2m record and listen"],
        R.metro),
    ],
  },
  {
    ...mod("mod-8", 7, "28-Day Week 4: Improvise & Perform", "Pentatonic improvisation, blues, River Flows, and Moonlight",
      "#f43f5e", "sparkles"),
    lessons: [
      dayLesson(22, "mod-8", "Pentatonic and blues scales", "Your first improvising notes",
        ["3m C major scale", "8m learn A minor pentatonic and the blues note", "6m improvise with a left-hand A minor chord", "3m play Canon"],
        R.blues),
      dayLesson(23, "mod-8", "Improvising over chords", "Melody on a progression",
        ["3m A minor pentatonic", "8m try a beginner improvisation exercise", "6m loop I-V-vi-IV in C for two minutes", "3m find Ode to Joy by ear"],
        `${R.improv}\n${R.ear}`,
        interactive("C Major Pentatonic",
          "Explore C-D-E-G-A-C.",
          ["C4", "D4", "E4", "G4", "A4", "C5"],
          "Use an even rhythm and leave space.")),
      dayLesson(24, "mod-8", "12-bar blues", "Form, sevenths, and licks",
        ["3m C blues scale", "8m play C 12-bar blues", "6m improvise with the blues scale", "3m play Let It Be"],
        R.blues,
        exercise("C Blues Scale",
          "Play C-Eb-F-Gb-G-Bb-C.",
          ["C4", "D#4", "F4", "F#4", "G4", "A#4", "C5"])),
      dayLesson(25, "mod-8", "River Flows in You, part 1", "Flowing arpeggios",
        ["3m A minor arpeggios", "4m practice the left-hand pattern", "10m learn the first section", "3m add pedal per chord"],
        R.river),
      dayLesson(26, "mod-8", "River Flows in You, part 2", "Joining sections",
        ["3m A minor arpeggios together", "10m learn and join the next section", "4m ear-train intervals and chords", "3m play both sections with pedal"],
        `${R.river}\n${R.ear}`),
      dayLesson(27, "mod-8", "Moonlight Sonata, opening", "Triplets and C-sharp minor",
        ["3m C-sharp minor scale slowly", "5m drill the right-hand triplet shape", "10m learn opening bars hands together", "2m add pedal per bar"],
        R.moon),
      dayLesson(28, "mod-8", "Recital day", "Perform and record",
        ["3m warm-up", "5m choose three pieces", "10m record one take of each", "2m compare with Day 7"],
        R.metro),
    ],
  },
  {
    ...mod("mod-9", 8, "Lead Sheets & Left-Hand Styles", "Alberti bass, broken chords, melody plus symbols",
      "#f59e0b", "album"),
    lessons: [
      lesson("l-9-1", "lead-sheet-basics", "Lead-Sheet Basics",
        "Match melody notes to chord symbols", 0, "mod-9", "advanced", 20, "theory", {
          sections: [
            theory("Reading Lead Sheets",
              "Read the melody from the staff and use chord symbols to supply the accompaniment. Keep rhythms flexible and avoid changing harmony too early."),
            interactive("C-G-Am-F",
              "Play C, G, A minor and F as block chords.",
              ["C4", "G3", "A3", "F3"], "Assign each chord to the left hand."),
          ],
        }),
      lesson("l-9-2", "pop-chord-progression", "Pop Progression I-V-vi-IV",
        "Play the common C, G, A minor, F progression", 1, "mod-9", "advanced", 15, "song", {
          sections: [{
            type: "song", title: "Pop Progression", composer: "Exercise",
            notes: ["C4", "E4", "G4", "G3", "B3", "D4", "A3", "C4", "E4", "F3", "A3", "C4"],
            noteDurations: ["2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n"],
            targetNotes: ["C4", "E4", "G4", "G3", "B3", "D4", "A3", "F3"], bpm: 100,
          }],
        }),
    ],
  },
  {
    ...mod("mod-10", 9, "Dynamics & Expression", "Fortepiano, pedal, articulation, and phrasing",
      "#14b8a6", "volume-2"),
    lessons: [
      lesson("l-5-1", "dynamics-basics", "Dynamics Basics",
        "Piano, forte, and gradual changes", 0, "mod-10", "advanced", 12, "theory", {
          sections: [
            theory("Dynamic Markings",
              "Piano is soft, forte is loud, crescendo grows, and decrescendo fades. Shape phrases rather than keeping every note at the same volume."),
            exercise("Dynamic Contrast",
              "Play C-D-E-F-G piano, then forte.",
              ["C4", "D4", "E4", "F4", "G4", "C4", "D4", "E4", "F4", "G4"]),
          ],
        }),
      lesson("l-5-2", "loud-and-soft", "Loud and Soft",
        "Practice matching dynamic levels", 1, "mod-10", "advanced", 12, "exercise", {
          sections: [exercise("Piano-to-Forte",
            "Repeat the phrase quietly, then loudly.",
            ["C4", "D4", "E4", "G4", "C5", "C5", "G4", "E4", "D4", "C4"])],
        }),
    ],
  },
  {
    ...mod("mod-11", 10, "Repertoire Ladder", "From Ode to Joy to Moonlight's opening",
      "#8b5cf6", "album"),
    lessons: [
      lesson("l-7-1", "ode-to-joy", "Ode to Joy",
        "Beethoven melody with hands together", 0, "mod-11", "advanced", 20, "song", {
          sections: [{
            type: "song", title: "Ode to Joy", composer: "Ludwig van Beethoven",
            notes: ["E4", "E4", "F4", "G4", "G4", "F4", "E4", "D4", "C4", "C4", "D4", "E4", "E4", "D4", "D4"],
            noteDurations: ["4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "4n", "2n"],
            targetNotes: ["C4", "D4", "E4", "F4", "G4"], bpm: 100,
          }],
        }),
      lesson("l-7-2", "amazing-grace", "Amazing Grace",
        "Traditional hymn in G major", 1, "mod-11", "advanced", 15, "song", {
          sections: [{
            type: "song", title: "Amazing Grace", composer: "John Newton / Traditional",
            notes: ["G3", "G3", "A3", "B3", "C4", "C4", "D4", "C4", "B3", "A3", "G3", "A3", "B3", "B3", "A3", "G3"],
            noteDurations: ["4n", "4n", "4n", "4n", "2n", "4n", "4n", "4n", "4n", "4n", "2n", "4n", "4n", "4n", "4n", "2n"],
            targetNotes: ["G3", "A3", "B3", "C4", "D4"], bpm: 90,
          }],
        }),
      lesson("l-11-3", "minuet-in-g", "Minuet in G",
        "Bach/Petzold classical piece in two sections", 2, "mod-11", "advanced", 25, "theory", {
          sections: [
            theory("Practice in Two Sections",
              "Learn hands separately, then join in two-bar chunks. Prioritize hand shifts and even timing.\n\nScore: [IMSLP Minuet in G](https://imslp.org/wiki/Minuet_in_G_major_%28Pezold,_Christian%29)",
              "classical-score"),
          ],
        }),
      lesson("l-11-4", "gymnopedie-no-1", "Gymnopedie No. 1",
        "Erik Satie: simple texture, pedal, and shape", 3, "mod-11", "advanced", 25, "theory", {
          sections: [
            theory("Gymnopedie No. 1",
              "Begin in the first eight bars. Use a quiet broken left hand and change pedal with each chord change.\n\nTutorial: [Gymnopedie No. 1](https://www.youtube.com/watch?v=7c_31O0aoXo)",
              "gymnopedie"),
          ],
        }),
      lesson("l-11-5", "let-it-be", "Let It Be",
        "Pop repertoire with a simple chord-and-melody texture", 4, "mod-11", "advanced", 20, "song", {
          sections: [{
            type: "song", title: "Let It Be (simplified)", composer: "John Lennon / Paul McCartney",
            notes: ["C4", "G3", "A3", "F3", "C4", "G3", "A3", "F3"],
            noteDurations: ["2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n"],
            targetNotes: ["C4", "G3", "A3", "F3"], bpm: 72,
          }],
        }),
      lesson("l-11-6", "fur-elise-opening", "Fur Elise Opening",
        "Beethoven A-section rocking motif", 5, "mod-11", "expert", 25, "song", {
          sections: [{
            type: "song", title: "Fur Elise opening", composer: "Ludwig van Beethoven",
            notes: ["E5", "D#5", "E5", "D#5", "E5", "B4", "D5", "C5", "A4"],
            noteDurations: ["8n", "8n", "8n", "8n", "8n", "4n", "4n", "4n", "2n"],
            targetNotes: ["E5", "D#5", "B4", "D5", "C5", "A4"], bpm: 72,
          }],
        }),
      lesson("l-11-7", "canon-in-d", "Canon in D",
        "Repeating loop and first melody section", 6, "mod-11", "expert", 25, "theory", {
          sections: [
            theory("Canon in D",
              "Practice the repeated D-A-B-F#-G-D-G-A accompaniment before adding the melody.\n\nTutorial: [Canon in D easiest version](https://www.youtube.com/watch?v=o5cCNgxpTp0)",
              "canon"),
          ],
        }),
      lesson("l-11-8", "river-flows-in-you", "River Flows in You",
        "Flowing arpeggios and pedal changes", 7, "mod-11", "expert", 30, "theory", {
          sections: [
            theory("River Flows in You",
              "Begin with A-minor arpeggios hands separate, add a broken left-hand pattern, and join sections with pedal on each chord change.\n\nTutorial: [River Flows in You](https://www.youtube.com/watch?v=gr5QyDSJNao)",
              "river"),
          ],
        }),
      lesson("l-11-9", "moonlight-opening", "Moonlight Sonata Opening",
        "Beethoven C-sharp minor first movement", 8, "mod-11", "expert", 30, "theory", {
          sections: [
            theory("Moonlight Opening",
              "Drill the steady triplet arpeggio shape slowly, then add the melody and pedal one change per bar.\n\nTutorial: [Moonlight Sonata beginner opening](https://www.youtube.com/watch?v=H_cwqfv-fU4)",
              "moonlight"),
          ],
        }),
    ],
  },
  {
    ...mod("mod-12", 11, "Improvisation & Blues", "Pentatonic, 12-bar blues, and spontaneous melody",
      "#f43f5e", "sparkles"),
    lessons: [
      lesson("l-8-1", "blues-scale", "The Blues Scale",
        "C minor-pentatonic color with a blues note", 0, "mod-12", "expert", 15, "interactive", {
          sections: [interactive("C Blues Scale",
            "C-Eb-F-F#-G-Bb-C.",
            ["C4", "D#4", "F4", "F#4", "G4", "A#4", "C5"],
            "Keep the rhythm relaxed and repeat short phrases.")],
        }),
      lesson("l-8-2", "pop-chord-progression", "Pop Chord Progression",
        "I-V-vi-IV improvisation loop", 1, "mod-12", "expert", 15, "song", {
          sections: [{
            type: "song", title: "Pop Progression", composer: "Exercise",
            notes: ["C4", "G3", "A3", "F3", "C4", "G3", "A3", "F3"],
            noteDurations: ["2n", "2n", "2n", "2n", "2n", "2n", "2n", "2n"],
            targetNotes: ["C4", "G3", "A3", "F3"], bpm: 100,
          }],
        }),
      lesson("l-12-3", "twelve-bar-blues", "Twelve-Bar Blues",
        "I7-IV7-V7 form in C", 2, "mod-12", "expert", 20, "theory", {
          sections: [
            theory("Twelve-Bar Form",
              "Play C7 for four bars, F7 for two, C7 for two, G7 for one, F7 for one, and C7 for the final two."),
            exercise("C Blues Phrase",
              "Mix C-Eb-F-Gb-G-Bb.",
              ["C4", "D#4", "F4", "F#4", "G4", "A#4"]),
          ],
        }),
    ],
  },
];

export function getModuleBySlug(slug: string): ModuleWithLessons | undefined {
  return CURRICULUM.find(
    (curriculumModule) =>
      curriculumModule.id === slug ||
      curriculumModule.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === slug,
  );
}

export function getLessonBySlug(slug: string): LessonWithContent | undefined {
  for (const curriculumModule of CURRICULUM) {
    const found = curriculumModule.lessons.find((curriculumLesson) => curriculumLesson.slug === slug);
    if (found) return found;
  }
  return undefined;
}
