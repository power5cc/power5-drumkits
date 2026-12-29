POWER5 DRUM KITS
164 one-shot drum, percussion and bass samples for Power5.cc, from seven CC0
kits by PhaseForge Audio Labs.
They were organized for the purpose of providing samples for the Power5.cc
sampler component.
24-bit WAV at 48,000 Hz; 155 stereo and 9 mono. Each is 0.08 to 2.3 seconds long.

FOLDERS
samples/Kicks        31
samples/Snares       45
samples/Claps        18
samples/Snaps         2
samples/Hats         33
samples/Percussion   32
samples/Bass          3
credits              The source list and license note that came with each kit.
                     They also list sounds from the kits that aren't included here.
tools                The script that writes manifest.json.

KITS
Drum & Bass, Dubstep Bass, House, Lo-Fi & Boom Bap, Melodic House, Trap, UK Drill.

FILE NAMES
PF_<Kit>_<Type>_<Number>_<Character>[_<Note>].wav
For example, PF_TrapFoundations_Kick_03_Deep.wav. The numbers have gaps because
this is a selection from the kits. Keep the file names as they are: they link
each sample to its entry in credits.

MANIFEST
manifest.json lists every sample with its path, a readable name, instrument,
kit, length in seconds, creator, source link and license. Its tags cover:
  Instrument   kick, snare, clap, snap, hi-hat, percussion, bass
  Character    tight, bright, crisp, deep, punchy, hard, dark
  Style        house, trap, dubstep, drum and bass, drill, lo-fi, boom bap, ...
  Recording    live, body percussion
After adding, changing or removing samples, run:
  node tools/make-manifest.js

LICENSE AND CREDITS
The samples are CC0 1.0 (public domain); see LICENSE.txt.
Selected, edited and level-matched by PhaseForge Audio Labs from CC0 recordings
on Freesound and from the sfzinstruments projects on GitHub.
