import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ActiveParticipants from '../components/ActiveParticipants.jsx';
import TrackPlayerTimer from '../components/TrackPlayerTimer.jsx';
import SoundclashCard from '../components/SoundclashCard.jsx';
import API from '../api/axiosClient.js';
import { useSocket } from '../hooks/useSocket.js';

const LoungeDashboard = ({ loungeId }) => {
   const [loungeData, setLoungeData] = useState(null);
   const [loading, setLoading] = useState(true);

   // Create Lounge modal state
   const [showCreateModal, setShowCreateModal] = useState(false);
   const [loungeVibes, setLoungeVibes] = useState('');
   const [creating, setCreating] = useState(false);
   const [createError, setCreateError] = useState('');

   // Join Lounge modal state
   const [showJoinModal, setShowJoinModal] = useState(false);
   const [inviteCode, setInviteCode] = useState('');
   const [joining, setJoining] = useState(false);
   const [joinError, setJoinError] = useState('');

   const navigate = useNavigate();

   // Pull current user details from localStorage
   const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
   const userId = storedUser.id || 'guest_id';
   const displayName = storedUser.username || 'GuestDJ';

   // Initialize the shared real-time socket connection for this room
   const socketResult = useSocket(loungeId, userId, displayName);
   const socket = socketResult?.current || socketResult?.socket || socketResult;

   const fetchLounge = useCallback(async (showSpinner = false) => {
      if (showSpinner) setLoading(true);
      try {
         const { data } = await API.get(`/lounges/${loungeId}`);
         setLoungeData(data.data || data);
      } catch (err) {
         console.error('Failed to load lounge:', err);
      } finally {
         if (showSpinner) setLoading(false);
      }
   }, [loungeId]);

   useEffect(() => {
      fetchLounge(true);
   }, [fetchLounge]);

   // Listen for live track segues and Soundclash lifecycle events
   useEffect(() => {
      if (!socket || typeof socket.on !== 'function') return;

      const handleTrackChanged = (data) => {
         if (data?.currentTrack) {
            setLoungeData((prev) => (prev ? { ...prev, currentTrackId: data.currentTrack } : prev));
         }
         fetchLounge(false);
      };

      const handleSoundclashStarted = (data) => {
         if (data?.soundclash) {
            setLoungeData((prev) => (prev ? { ...prev, soundclash: data.soundclash } : prev));
         }
         fetchLounge(false);
      };

      const handleSoundclashEnded = (data) => {
         setLoungeData((prev) =>
            prev
               ? {
                  ...prev,
                  queue: data?.queue || prev.queue,
                  soundclash: { candidates: [], endsAt: null, votes: {} },
               }
               : prev
         );
         fetchLounge(false);
      };

      socket.on('lounge.track.changed', handleTrackChanged);
      socket.on('soundclash_started', handleSoundclashStarted);
      socket.on('soundclash_ended', handleSoundclashEnded);

      return () => {
         socket.off('lounge.track.changed', handleTrackChanged);
         socket.off('soundclash_started', handleSoundclashStarted);
         socket.off('soundclash_ended', handleSoundclashEnded);
      };
   }, [socket, fetchLounge]);

   const handleLeaveLounge = () => {
      if (socket?.disconnect) socket.disconnect();
      navigate('/dashboard');
   };

   const handleLogout = () => {
      localStorage.clear();
      window.location.replace('/auth');
   };

   const handleStartSoundclash = () => {
      if (!socket?.emit) return;
      socket.emit('start_soundclash', { loungeId });
   };

   const handleCreateLounge = async (e) => {
      e.preventDefault();
      if (!loungeVibes.trim()) return;

      setCreating(true);
      setCreateError('');
      try {
         const { data } = await API.post('/lounges', {
            hostId: storedUser.id || null,
            loungeVibes: loungeVibes.trim(),
         });

         const newLoungeId = data?.data?.loungeId || data?.data?._id || data?.loungeId;
         setShowCreateModal(false);
         setLoungeVibes('');

         if (newLoungeId) {
            navigate(`/lounge/${newLoungeId}`);
         }
      } catch (err) {
         setCreateError(err.response?.data?.message || 'Failed to create lounge');
      } finally {
         setCreating(false);
      }
   };

   const handleJoinLounge = async (e) => {
      e.preventDefault();
      const cleanedCode = inviteCode.trim();
      if (!cleanedCode) return;

      setJoining(true);
      setJoinError('');
      try {
         const { data } = await API.get(`/lounges/invite/${cleanedCode}`);
         const targetLoungeId = data?.data?._id || data?._id;

         if (!targetLoungeId) {
            throw new Error('Lounge not found');
         }

         setShowJoinModal(false);
         setInviteCode('');
         navigate(`/lounge/${targetLoungeId}`);
      } catch (err) {
         setJoinError(err.response?.data?.message || 'Invalid invite code');
      } finally {
         setJoining(false);
      }
   };

   const formatDuration = (secs) => {
      if (!secs) return '--:--';
      const mins = Math.floor(secs / 60);
      const rem = secs % 60;
      return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
   };

   if (loading) {
      return (
         <div className="min-h-screen bg-[#190019] text-[#DFB6B2] flex items-center justify-center font-medium">
            Loading AI DJ Studio...
         </div>
      );
   }

   const isSoundclashActive =
      loungeData?.soundclash?.endsAt &&
      new Date(loungeData.soundclash.endsAt) > new Date() &&
      loungeData?.soundclash?.candidates?.length > 0;

   return (
      <div className="min-h-screen bg-[#190019] text-[#FBE4D8] p-6 md:p-8">
         {/* Top Header Bar */}
         <header className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-4 mb-8 border-b border-[#522B5B]/70 pb-5">
            <div>
               <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DFB6B2] animate-pulse" />
                  <h1 className="text-3xl font-black tracking-tight text-[#FBE4D8]">
                     {loungeData?.loungeVibes || 'AI DJ Lounge'}
                  </h1>
               </div>
               <p className="text-sm text-[#DFB6B2]/80 mt-1 font-medium">
                  Real-time collaborative audio session
                  {loungeData?.inviteCode && (
                     <span className="ml-3 inline-block bg-[#2B124C] text-[#FBE4D8] px-2.5 py-0.5 rounded-md font-mono text-xs border border-[#854F6C]">
                        CODE: {loungeData.inviteCode}
                     </span>
                  )}
               </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
               <button
                  onClick={handleLeaveLounge}
                  className="text-xs bg-[#2B124C] hover:bg-[#522B5B] text-[#DFB6B2] px-4 py-2 rounded-xl font-bold tracking-wide transition cursor-pointer border border-[#854F6C]"
               >
                  Leave Lounge
               </button>

               <button
                  onClick={() => setShowJoinModal(true)}
                  className="text-xs bg-[#2B124C] hover:bg-[#522B5B] text-[#FBE4D8] px-4 py-2 rounded-xl font-bold tracking-wide transition shadow-sm cursor-pointer border border-[#854F6C]"
               >
                  Join Lounge
               </button>

               <button
                  onClick={() => setShowCreateModal(true)}
                  className="text-xs bg-[#854F6C] hover:bg-[#522B5B] text-[#FBE4D8] px-4 py-2 rounded-xl font-bold tracking-wide transition shadow-sm cursor-pointer border border-[#DFB6B2]/30"
               >
                  + Create Lounge
               </button>

               <span className="text-xs bg-[#2B124C] border border-[#522B5B] px-3.5 py-2 rounded-xl text-[#DFB6B2] font-medium">
                  Role:{' '}
                  <strong className="text-[#FBE4D8] uppercase tracking-wider">
                     {storedUser.role || 'listener'}
                  </strong>
               </span>

               <button
                  onClick={handleLogout}
                  className="text-xs bg-[#DFB6B2] hover:bg-[#FBE4D8] text-[#190019] px-4 py-2 rounded-xl font-bold tracking-wide transition shadow-sm cursor-pointer"
               >
                  Logout
               </button>
            </div>
         </header>

         {/* Main Grid Layout */}
         <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            {/* Left Sidebar: Active Participants */}
            <div className="lg:col-span-1 w-full rounded-2xl overflow-hidden border border-[#522B5B]/70 bg-[#2B124C]/60">
               <ActiveParticipants
                  loungeId={loungeId}
                  userId={userId}
                  displayName={displayName}
               />
            </div>

            {/* Center Area: Player Timer, Soundclash & Up Next Queue */}
            <div className="lg:col-span-3 w-full space-y-6">
               <div className="w-full rounded-2xl overflow-hidden border border-[#522B5B]/70 bg-[#2B124C]/60">
                  <TrackPlayerTimer
                     loungeId={loungeId}
                     currentTrack={loungeData?.currentTrackId}
                  />
               </div>

               {isSoundclashActive && (
                  <div className="w-full rounded-2xl overflow-hidden border border-[#854F6C] bg-[#2B124C]/80">
                     <SoundclashCard
                        loungeId={loungeId}
                        userId={userId}
                        candidates={loungeData.soundclash.candidates}
                        endsAt={loungeData.soundclash.endsAt}
                        initialVotes={loungeData.soundclash.votes}
                     />
                  </div>
               )}

               {/* Up Next Queue Card */}
               <div className="w-full rounded-2xl border border-[#522B5B]/70 bg-[#2B124C] p-6">
                  <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                     <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DFB6B2]">
                           Up Next Queue ({loungeData?.queue?.length || 0})
                        </h3>
                        <p className="text-xs text-[#DFB6B2]/70 mt-0.5">
                           Auto-segues seamlessly when the current track finishes
                        </p>
                     </div>

                     {!isSoundclashActive && (loungeData?.queue?.length || 0) >= 2 && (
                        <button
                           onClick={handleStartSoundclash}
                           className="text-xs bg-[#854F6C] hover:bg-[#522B5B] text-[#FBE4D8] px-3.5 py-2 rounded-xl font-bold tracking-wide transition cursor-pointer border border-[#DFB6B2]/30"
                        >
                           ⚡ Start Soundclash
                        </button>
                     )}
                  </div>

                  {loungeData?.queue && loungeData.queue.length > 0 ? (
                     <ul className="space-y-2.5">
                        {loungeData.queue.map((track, idx) => (
                           <li
                              key={track._id || idx}
                              className="bg-[#190019]/70 border border-[#522B5B] rounded-xl px-4 py-3 flex justify-between items-center gap-4"
                           >
                              <div className="flex items-center gap-3 min-w-0">
                                 <span className="text-xs font-mono text-[#854F6C] font-bold">
                                    #{idx + 1}
                                 </span>
                                 <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#FBE4D8] truncate">
                                       {track.title}
                                    </p>
                                    <p className="text-xs text-[#DFB6B2]/75 truncate">
                                       {track.artist}
                                    </p>
                                 </div>
                              </div>

                              <div className="flex items-center gap-4 shrink-0 text-xs font-mono text-[#DFB6B2]/80">
                                 {track.acoustic?.bpm && <span>{track.acoustic.bpm} BPM</span>}
                                 {track.acoustic?.camelotKey && (
                                    <span className="bg-[#2B124C] px-2 py-0.5 rounded border border-[#522B5B]">
                                       {track.acoustic.camelotKey}
                                    </span>
                                 )}
                                 <span>{formatDuration(track.duration)}</span>
                              </div>
                           </li>
                        ))}
                     </ul>
                  ) : (
                     <p className="text-sm text-[#DFB6B2]/70 italic bg-[#190019]/50 p-4 rounded-xl text-center border border-[#522B5B]/50">
                        Queue is empty.
                     </p>
                  )}
               </div>
            </div>
         </main>

         {/* Create Lounge Modal */}
         {showCreateModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
               <div className="w-full max-w-md bg-[#2B124C] border border-[#854F6C] rounded-2xl p-6 shadow-2xl text-[#FBE4D8]">
                  <div className="flex justify-between items-center mb-4">
                     <h2 className="text-xl font-bold">Create a New Lounge</h2>
                     <button
                        onClick={() => setShowCreateModal(false)}
                        className="text-[#DFB6B2] hover:text-[#FBE4D8] text-lg cursor-pointer"
                     >
                        ✕
                     </button>
                  </div>

                  {createError && (
                     <div className="mb-4 text-xs bg-red-500/20 border border-red-400/50 text-red-200 p-2.5 rounded-lg">
                        {createError}
                     </div>
                  )}

                  <form onSubmit={handleCreateLounge} className="space-y-4">
                     <div>
                        <label className="block text-xs uppercase tracking-wider text-[#DFB6B2] mb-1.5 font-semibold">
                           Lounge Vibe / Name
                        </label>
                        <input
                           type="text"
                           value={loungeVibes}
                           onChange={(e) => setLoungeVibes(e.target.value)}
                           placeholder="e.g. Late Night Lo-Fi, High-Energy EDM"
                           required
                           className="w-full bg-[#190019] border border-[#522B5B] rounded-xl px-4 py-2.5 text-[#FBE4D8] placeholder-[#854F6C] focus:outline-none focus:border-[#DFB6B2]"
                        />
                     </div>

                     <div className="flex justify-end gap-2 pt-2">
                        <button
                           type="button"
                           onClick={() => setShowCreateModal(false)}
                           className="text-xs px-4 py-2 rounded-xl border border-[#522B5B] text-[#DFB6B2] hover:bg-[#522B5B]/40 cursor-pointer"
                        >
                           Cancel
                        </button>
                        <button
                           type="submit"
                           disabled={creating}
                           className="text-xs px-5 py-2 rounded-xl bg-[#DFB6B2] hover:bg-[#FBE4D8] text-[#190019] font-bold transition cursor-pointer disabled:opacity-50"
                        >
                           {creating ? 'Creating...' : 'Launch Lounge'}
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}

         {/* Join Lounge Modal */}
         {showJoinModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
               <div className="w-full max-w-md bg-[#2B124C] border border-[#854F6C] rounded-2xl p-6 shadow-2xl text-[#FBE4D8]">
                  <div className="flex justify-between items-center mb-4">
                     <h2 className="text-xl font-bold">Join by Invite Code</h2>
                     <button
                        onClick={() => setShowJoinModal(false)}
                        className="text-[#DFB6B2] hover:text-[#FBE4D8] text-lg cursor-pointer"
                     >
                        ✕
                     </button>
                  </div>

                  {joinError && (
                     <div className="mb-4 text-xs bg-red-500/20 border border-red-400/50 text-red-200 p-2.5 rounded-lg">
                        {joinError}
                     </div>
                  )}

                  <form onSubmit={handleJoinLounge} className="space-y-4">
                     <div>
                        <label className="block text-xs uppercase tracking-wider text-[#DFB6B2] mb-1.5 font-semibold">
                           6-Character Invite Code
                        </label>
                        <input
                           type="text"
                           value={inviteCode}
                           onChange={(e) => setInviteCode(e.target.value)}
                           placeholder="e.g. A1B2C3"
                           required
                           className="w-full bg-[#190019] border border-[#522B5B] rounded-xl px-4 py-2.5 text-[#FBE4D8] font-mono tracking-widest placeholder-[#854F6C] focus:outline-none focus:border-[#DFB6B2]"
                        />
                     </div>

                     <div className="flex justify-end gap-2 pt-2">
                        <button
                           type="button"
                           onClick={() => setShowJoinModal(false)}
                           className="text-xs px-4 py-2 rounded-xl border border-[#522B5B] text-[#DFB6B2] hover:bg-[#522B5B]/40 cursor-pointer"
                        >
                           Cancel
                        </button>
                        <button
                           type="submit"
                           disabled={joining}
                           className="text-xs px-5 py-2 rounded-xl bg-[#DFB6B2] hover:bg-[#FBE4D8] text-[#190019] font-bold transition cursor-pointer disabled:opacity-50"
                        >
                           {joining ? 'Joining...' : 'Enter Room'}
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}
      </div>
   );
};

export default LoungeDashboard;