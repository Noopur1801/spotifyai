import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Track from './models/Track.js';

dotenv.config();

const sampleTracks = [
  {
    title: 'Midnight Velvet (30s Demo)',
    artist: 'Kairo & Sol',
    duration: 30,
    audioAssets: 'https://example.com/audio/midnight-velvet.mp3',
    acoustic: { bpm: 120, camelotKey: '8A', energy: 0.65, valence: 0.45 },
    timeline: [
      { ts: 5, type: 'trivia', text: 'Recorded live in Berlin using analog tape saturation.' },
      { ts: 18, type: 'glossary', text: 'Camelot 8A (A Minor) blends smoothly into 8B or 9A.' },
    ],
  },
  {
    title: 'Neon Plum Horizon',
    artist: 'Vespera',
    duration: 195,
    audioAssets: 'https://example.com/audio/neon-plum-horizon.mp3',
    acoustic: { bpm: 122, camelotKey: '8A', energy: 0.74, valence: 0.58 },
    timeline: [
      { ts: 15, type: 'sample_credit', text: 'Features a chopped 1984 Juno-106 arpeggio.' },
    ],
  },
  {
    title: 'Afterhours Echo',
    artist: 'DJ Nova',
    duration: 210,
    audioAssets: 'https://example.com/audio/afterhours-echo.mp3',
    acoustic: { bpm: 124, camelotKey: '9A', energy: 0.81, valence: 0.52 },
  },
  {
    title: 'Silk & Static',
    artist: 'Mira Chen',
    duration: 185,
    audioAssets: 'https://example.com/audio/silk-and-static.mp3',
    acoustic: { bpm: 121, camelotKey: '8B', energy: 0.62, valence: 0.71 },
  },
  {
    title: 'Lunar Drift',
    artist: 'Subtle State',
    duration: 224,
    audioAssets: 'https://example.com/audio/lunar-drift.mp3',
    acoustic: { bpm: 118, camelotKey: '7A', energy: 0.55, valence: 0.4 },
  },
  {
    title: 'Electric Mirage',
    artist: 'Pulse Theory',
    duration: 202,
    audioAssets: 'https://example.com/audio/electric-mirage.mp3',
    acoustic: { bpm: 126, camelotKey: '9A', energy: 0.88, valence: 0.66 },
  },
  {
    title: 'Amber Skyway',
    artist: 'Nora Vale',
    duration: 190,
    audioAssets: 'https://example.com/audio/amber-skyway.mp3',
    acoustic: { bpm: 123, camelotKey: '10A', energy: 0.72, valence: 0.79 },
  },
  {
    title: 'Deep Current',
    artist: 'Lowtide',
    duration: 230,
    audioAssets: 'https://example.com/audio/deep-current.mp3',
    acoustic: { bpm: 125, camelotKey: '9B', energy: 0.78, valence: 0.49 },
  },
  {
    title: 'Obsidian Groove',
    artist: 'Soren K',
    duration: 208,
    audioAssets: 'https://example.com/audio/obsidian-groove.mp3',
    acoustic: { bpm: 122, camelotKey: '8A', energy: 0.76, valence: 0.51 },
  },
  {
    title: 'First Light',
    artist: 'Aetheris',
    duration: 216,
    audioAssets: 'https://example.com/audio/first-light.mp3',
    acoustic: { bpm: 120, camelotKey: '7B', energy: 0.68, valence: 0.84 },
  },
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('Missing MONGO_URI or MONGODB_URI in .env');
    }

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB...');

    await Track.deleteMany({});
    const inserted = await Track.insertMany(sampleTracks);

    console.log(`Successfully seeded ${inserted.length} tracks!`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedDatabase();