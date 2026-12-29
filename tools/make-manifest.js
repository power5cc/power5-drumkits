#!/usr/bin/env node
// Writes manifest.json, the list of drum samples that power5.cc and power5.js read. Run it
// after adding, changing or removing samples, then commit and tag a new version:
//   node tools/make-manifest.js
//
// Samples are in samples/<Instrument>/. Tags come from the instrument and the file name,
//   PF_<Kit>_<Type>_<Number>_<Character>[_<Note>].wav
// and each sample's credit from credits/<Kit>/SOURCES.txt, which came with the kit.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare;
const list = (dir, dirs) => fs.readdirSync(dir, { withFileTypes: true })
  .filter((e) => !e.name.startsWith('.') && e.isDirectory() === dirs).map((e) => e.name).sort(byName);

// The kit part of a file name: the kit's folder in credits, and its tags.
const KITS = {
  DrumBassNeuroDnBArsenal: { kit: 'Drum & Bass', tags: ['drum and bass', 'dnb', 'neuro'] },
  DubstepBassArsenal: { kit: 'Dubstep Bass', tags: ['dubstep'] },
  HouseFoundations: { kit: 'House', tags: ['house'] },
  BoomBapLoFiHipHop: { kit: 'Lo-Fi & Boom Bap', tags: ['lo-fi', 'boom bap', 'hip-hop'] },
  MelodicHouseDeepHouse: { kit: 'Melodic House', tags: ['house', 'melodic house', 'deep house'] },
  TrapFoundations: { kit: 'Trap', tags: ['trap'] },
  UKDrillKit: { kit: 'UK Drill', tags: ['drill', 'uk drill'] },
};
// The type part: its folder, instrument, a label for names, and its tags.
const TYPES = {
  Kick: { folder: 'Kicks', instrument: 'kick', label: 'Kick', tags: ['kick', 'kick drum', 'drum'] },
  Snare: { folder: 'Snares', instrument: 'snare', label: 'Snare', tags: ['snare', 'snare drum', 'drum'] },
  Clap: { folder: 'Claps', instrument: 'clap', label: 'Clap', tags: ['clap', 'hand clap'] },
  ClapBody: { folder: 'Claps', instrument: 'clap', label: 'Body Clap', tags: ['clap', 'hand clap', 'body percussion'] },
  Snap: { folder: 'Snaps', instrument: 'snap', label: 'Snap', tags: ['snap', 'finger snap'] },
  Hat: { folder: 'Hats', instrument: 'hi-hat', label: 'Hat', tags: ['hi-hat', 'hat', 'cymbal'] },
  LiveHat: { folder: 'Hats', instrument: 'hi-hat', label: 'Live Hat', tags: ['hi-hat', 'hat', 'cymbal', 'live'] },
  Perc: { folder: 'Percussion', instrument: 'percussion', label: 'Perc', tags: ['percussion', 'perc'] },
  PercLive: { folder: 'Percussion', instrument: 'percussion', label: 'Live Perc', tags: ['percussion', 'perc', 'live'] },
  Bass: { folder: 'Bass', instrument: 'bass', label: 'Bass', tags: ['bass'] },
};

// { "<file>.wav": { source, credit, license } } from a kit's SOURCES.txt: a file name on
// one line, then "  <url> by <who> (<license>)".
function readSources(file) {
  const out = {};
  let wav = null;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\s+(https?:\/\/\S+) by (.+) \(([^()]+)\)\s*$/.exec(line);
    if (m && wav) out[wav] = { source: m[1], credit: m[2], license: m[3] };
    else if (/^\S.*\.wav$/i.test(line)) wav = line.trim();
  }
  return out;
}

// A WAV's length in seconds, from its fmt and data chunks.
function seconds(wav, rel) {
  if (wav.toString('latin1', 0, 4) !== 'RIFF' || wav.toString('latin1', 8, 12) !== 'WAVE') throw new Error(rel + ' isn’t a WAV');
  let rate = 0;
  for (let at = 12; at + 8 <= wav.length;) {
    const id = wav.toString('latin1', at, at + 4), size = wav.readUInt32LE(at + 4);
    if (id === 'fmt ') rate = wav.readUInt32LE(at + 16);
    if (id === 'data') return Math.round(size / rate * 1000) / 1000;
    at += 8 + size + (size & 1);
  }
  throw new Error(rel + ' has no data chunk');
}

const sources = {};
for (const k of Object.values(KITS)) sources[k.kit] = readSources(path.join(ROOT, 'credits', k.kit, 'SOURCES.txt'));

const files = [];
for (const folder of list(path.join(ROOT, 'samples'), true)) {
  const here = [];
  for (const file of list(path.join(ROOT, 'samples', folder), false).filter((f) => /\.wav$/i.test(f))) {
    const rel = 'samples/' + folder + '/' + file;
    const m = /^PF_([^_]+)_([^_]+)_(\d+)_([A-Za-z]+)(?:_([A-G]#?\d))?\.wav$/i.exec(file);
    const kit = m && KITS[m[1]], type = m && TYPES[m[2]];
    if (!kit || !type) throw new Error(rel + ': can’t read its kit and type from its name');
    if (type.folder !== folder) throw new Error(rel + ' belongs in ' + type.folder);
    const from = sources[kit.kit][file];
    if (!from) throw new Error(rel + ' isn’t in credits/' + kit.kit + '/SOURCES.txt');
    const wav = fs.readFileSync(path.join(ROOT, rel));
    const character = m[4], note = m[5];
    const entry = {
      path: rel,
      name: [kit.kit, type.label, m[3], character, note].filter(Boolean).join(' '),
      folder,
      bytes: wav.length,
      about: character + ' ' + type.label.toLowerCase() + (note ? ' in ' + note : '') + ' from the ' + kit.kit + ' kit.',
      instrument: type.instrument,
      tags: [...type.tags, character.toLowerCase(), ...kit.tags, ...(note ? [note] : [])],
      kit: kit.kit,
    };
    if (note) entry.note = note;
    entry.seconds = seconds(wav, rel);
    Object.assign(entry, { credit: from.credit, source: from.source, license: from.license });
    here.push(entry);
  }
  files.push(...here.sort((a, b) => byName(a.name, b.name)));
}

const kits = Object.values(KITS).map((k) => k.kit);
const manifest = {
  format: 1,
  prefix: 'factory:',
  kinds: {
    samples: {
      label: 'Samples',
      packs: [{
        id: 'cc0-drums',
        name: 'CC0 Drums',
        description: files.length + ' one-shot drum, percussion and bass samples in ' + new Set(files.map((f) => f.folder)).size + ' instrument folders, from ' + kits.length + ' PhaseForge CC0 kits: ' + kits.join(', ') + '.',
        credit: 'PhaseForge Audio Labs',
        license: 'CC0-1.0',
        files,
      }],
    },
  },
};
fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log('manifest.json: ' + files.length + ' samples');
