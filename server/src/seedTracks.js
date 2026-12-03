import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Track from './models/Track.js';

dotenv.config();

const CLOUD_MP3S = [
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
];

const sampleTracks = [
  {
    title: 'Midnight Velvet (30s Demo)',
    artist: 'Kairo & Sol',
    duration: 30,
    audioAssets: CLOUD_MP3S[0],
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
    audioAssets: CLOUD_MP3S[1],
    acoustic: { bpm: 122, camelotKey: '8A', energy: 0.74, valence: 0.58 },
    timeline: [
      { ts: 15, type: 'sample_credit', text: 'Features a chopped 1984 Juno-106 arpeggio.' },
    ],
  },
  {
    title: 'Afterhours Echo',
    artist: 'DJ Nova',
    duration: 210,
    audioAssets: CLOUD_MP3S[2],
    acoustic: { bpm: 124, camelotKey: '9A', energy: 0.81, valence: 0.52 },
  },
  {
    title: 'Silk & Static',
    artist: 'Mira Chen',
    duration: 185,
    audioAssets: CLOUD_MP3S[3],
    acoustic: { bpm: 121, camelotKey: '8B', energy: 0.62, valence: 0.71 },
  },
  {
    title: 'Lunar Drift',
    artist: 'Subtle State',
    duration: 224,
    audioAssets: CLOUD_MP3S[4],
    acoustic: { bpm: 118, camelotKey: '7A', energy: 0.55, valence: 0.4 },
  },
  {
    title: 'Electric Mirage',
    artist: 'Pulse Theory',
    duration: 202,
    audioAssets: CLOUD_MP3S[5],
    acoustic: { bpm: 126, camelotKey: '9A', energy: 0.88, valence: 0.66 },
  },
  {
    title: 'Amber Skyway',
    artist: 'Nora Vale',
    duration: 190,
    audioAssets: CLOUD_MP3S[6],
    acoustic: { bpm: 123, camelotKey: '10A', energy: 0.72, valence: 0.79 },
  },
  {
    title: 'Deep Current',
    artist: 'Lowtide',
    duration: 230,
    audioAssets: CLOUD_MP3S[7],
    acoustic: { bpm: 125, camelotKey: '9B', energy: 0.78, valence: 0.49 },
  },
  {
    title: 'Obsidian Groove',
    artist: 'Soren K',
    duration: 208,
    audioAssets: CLOUD_MP3S[8],
    acoustic: { bpm: 122, camelotKey: '8A', energy: 0.76, valence: 0.51 },
  },
  {
    title: 'First Light',
    artist: 'Aetheris',
    duration: 216,
    audioAssets: CLOUD_MP3S[9],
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