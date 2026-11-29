import crypto from 'crypto';
import DJLounge from '../models/DJLounge.js';
import Track from '../models/Track.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Get all available DJ Lounges
// @route   GET /api/v1/lounges
export const getAllLounges = asyncHandler(async (req, res) => {
  const lounges = await DJLounge.find()
    .populate('hostId', 'username')
    .sort({ createdAt: -1 })
    .limit(20);

  res.status(200).json({
    success: true,
    data: lounges,
  });
});

// @desc    Get DJ Lounge details by 6-char Invite Code
// @route   GET /api/v1/lounges/invite/:code
export const getLoungeByInviteCode = asyncHandler(async (req, res) => {
  const code = req.params.code?.trim().toUpperCase();

  if (!code) {
    return res.status(400).json({ success: false, message: 'Invite code is required' });
  }

  const lounge = await DJLounge.findOne({ inviteCode: code });

  if (!lounge) {
    return res.status(404).json({ success: false, message: 'No lounge found with that invite code' });
  }

  res.status(200).json({
    success: true,
    data: lounge,
  });
});

// @desc    Get DJ Lounge details by ID
// @route   GET /api/v1/lounges/:id
export const getLoungeById = asyncHandler(async (req, res) => {
  const lounge = await DJLounge.findById(req.params.id)
    .populate('hostId', 'username email role')
    .populate('currentTrackId')
    .populate('queue');

  if (!lounge) {
    return res.status(404).json({ success: false, message: 'DJ Lounge not found' });
  }

  res.status(200).json({
    success: true,
    data: lounge,
  });
});

// @desc    Create a new DJ Lounge
// @route   POST /api/v1/lounges
export const createLounge = asyncHandler(async (req, res) => {
  const {
    hostId,
    seedTrackId,
    loungeVibes,
    maxParticipants,
    bpmTolerancePct,
    soundclashEnabled,
    aiVerbosity,
  } = req.body;

  const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();

  let initialCurrentTrack = seedTrackId || null;
  let initialQueue = seedTrackId ? [seedTrackId] : [];

  // Auto-load seeded tracks if no specific seedTrackId was sent
  if (!seedTrackId) {
    const seededTracks = await Track.find().limit(5);
    if (seededTracks.length > 0) {
      initialCurrentTrack = seededTracks[0]._id;
      initialQueue = seededTracks.slice(1).map((track) => track._id);
    }
  }

  const lounge = await DJLounge.create({
    hostId: hostId || null,
    inviteCode,
    loungeVibes: loungeVibes || 'General Vibe',
    queue: initialQueue,
    currentTrackId: initialCurrentTrack,
    currentTrackTime: 0,
    settings: {
      maxParticipants: maxParticipants || 50,
      bpmTolerancePct: bpmTolerancePct || 8,
      soundclashEnabled: soundclashEnabled ?? true,
      aiVerbosity: aiVerbosity || 'normal',
    },
  });

  res.status(201).json({
    success: true,
    data: {
      loungeId: lounge._id,
      inviteCode: lounge.inviteCode,
      loungeVibes: lounge.loungeVibes,
      status: lounge.status,
      hostId: lounge.hostId,
      createdAt: lounge.createdAt,
    },
  });
});