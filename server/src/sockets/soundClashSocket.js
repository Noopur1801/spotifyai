import DJLounge from '../models/DJLounge.js';
import Track from '../models/Track.js';

// Track active room countdown timers so overlapping clashes clear cleanly
const activeSoundclashTimers = new Map();

const resolveSoundclash = async (io, loungeId) => {
  try {
    activeSoundclashTimers.delete(String(loungeId));

    const lounge = await DJLounge.findById(loungeId);
    if (!lounge || !lounge.soundclash?.candidates?.length) return;

    const candidateIds = lounge.soundclash.candidates.map((id) => String(id));
    const votesObj =
      lounge.soundclash.votes instanceof Map
        ? Object.fromEntries(lounge.soundclash.votes)
        : lounge.soundclash.votes || {};

    // Initialize counts for every candidate so 0-vote tracks are represented
    const voteCounts = {};
    candidateIds.forEach((id) => {
      voteCounts[id] = 0;
    });

    Object.values(votesObj).forEach((votedTrackId) => {
      const key = String(votedTrackId);
      if (voteCounts[key] !== undefined) {
        voteCounts[key] += 1;
      }
    });

    // Pick highest-voted track (defaults to candidate[0] on a tie or zero votes)
    let winnerId = candidateIds[0];
    let maxVotes = -1;
    for (const id of candidateIds) {
      if (voteCounts[id] > maxVotes) {
        maxVotes = voteCounts[id];
        winnerId = id;
      }
    }

    // Move winning track to #1 in Up Next queue without duplicating it
    const remainingQueue = (lounge.queue || []).filter(
      (trackId) => String(trackId) !== winnerId
    );
    lounge.queue = [winnerId, ...remainingQueue];

    // Clear active Soundclash state
    lounge.soundclash = {
      endsAt: null,
      candidates: [],
      votes: {},
    };
    await lounge.save();

    const [updatedLounge, winnerTrack] = await Promise.all([
      DJLounge.findById(loungeId).populate('queue currentTrackId'),
      Track.findById(winnerId),
    ]);

    io.to(String(loungeId)).emit('soundclash_ended', {
      loungeId,
      winnerTrack,
      voteCounts,
      queue: updatedLounge?.queue || [],
    });
  } catch (err) {
    console.error('Error resolving soundclash:', err.message);
  }
};

export const setupSoundclashHandlers = (io, socket) => {
  // Start a soundclash (default duration: 30 seconds for fast live testing)
  socket.on('start_soundclash', async ({ loungeId, candidateTrackIds, durationSec = 30 }) => {
    try {
      const lounge = await DJLounge.findById(loungeId);
      if (!lounge) {
        return socket.emit('soundclash_error', { message: 'Lounge not found' });
      }

      let candidates = candidateTrackIds;
      if (!candidates || candidates.length === 0) {
        if (lounge.queue && lounge.queue.length >= 2) {
          candidates = lounge.queue.slice(0, 3);
        } else {
          const fallbackTracks = await Track.find().limit(3);
          candidates = fallbackTracks.map((t) => t._id);
        }
      }

      const endsAt = new Date(Date.now() + durationSec * 1000);

      lounge.soundclash = {
        endsAt,
        candidates,
        votes: {},
      };
      await lounge.save();

      const populatedLounge = await DJLounge.findById(loungeId).populate('soundclash.candidates');

      // Reset any existing timer for this room and schedule auto-resolution
      const roomKey = String(loungeId);
      if (activeSoundclashTimers.has(roomKey)) {
        clearTimeout(activeSoundclashTimers.get(roomKey));
      }
      const timer = setTimeout(() => resolveSoundclash(io, roomKey), durationSec * 1000);
      activeSoundclashTimers.set(roomKey, timer);

      io.to(roomKey).emit('soundclash_started', {
        loungeId,
        soundclash: populatedLounge.soundclash,
      });
    } catch (err) {
      socket.emit('soundclash_error', { message: err.message });
    }
  });

  // Cast a vote while endsAt is still in the future
  socket.on('cast_vote', async ({ loungeId, userId, trackId }) => {
    try {
      const lounge = await DJLounge.findById(loungeId);
      const isActive =
        lounge?.soundclash?.endsAt && new Date(lounge.soundclash.endsAt) > new Date();

      if (!isActive) {
        return socket.emit('soundclash_error', { message: 'No active soundclash' });
      }

      lounge.soundclash.votes.set(String(userId || socket.id), String(trackId));
      await lounge.save();

      io.to(String(loungeId)).emit('vote_updated', {
        loungeId,
        votes: Object.fromEntries(lounge.soundclash.votes),
        candidates: lounge.soundclash.candidates,
        endsAt: lounge.soundclash.endsAt,
      });
    } catch (err) {
      socket.emit('soundclash_error', { message: err.message });
    }
  });
};