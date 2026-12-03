import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const TrackPlayerTimer = ({ loungeId, currentTrack }) => {
   const [socket, setSocket] = useState(null);
   const [timeLeft, setTimeLeft] = useState(0);
   const [isPlaying, setIsPlaying] = useState(false);
   const [isMuted, setIsMuted] = useState(false);
   const [activeNote, setActiveNote] = useState(null);

   const audioRef = useRef(null);

   // Initialize socket connection
   useEffect(() => {
      const newSocket = io('http://localhost:5000');
      setSocket(newSocket);

      newSocket.emit('join_lounge', { loungeId });

      // Listen for track changes broadcasted from the server
      newSocket.on('lounge.track.changed', (data) => {
         console.log('New track loaded via auto-segue:', data.currentTrack.title);
         setTimeLeft(data.currentTrack.duration || data.currentTrack.durationSeconds || 180);
         setActiveNote(null);
         setIsPlaying(true);
      });

      return () => newSocket.disconnect();
   }, [loungeId]);

   // Sync timer and audio source when currentTrack prop changes
   useEffect(() => {
      const trackDuration = currentTrack?.duration || currentTrack?.durationSeconds;
      if (currentTrack && trackDuration) {
         setTimeLeft(trackDuration);
         setActiveNote(null);
         setIsPlaying(true);
      }

      const audioEl = audioRef.current;
      if (!audioEl) return;

      if (currentTrack?.audioAssets) {
         audioEl.src = currentTrack.audioAssets;
         audioEl.currentTime = 0;
         audioEl.play().catch(() => {
            // Autoplay may be blocked until the user interacts with the page
         });
      } else {
         audioEl.pause();
         audioEl.removeAttribute('src');
      }
   }, [currentTrack]);

   // Sync play/pause and mute state with the HTML5 audio element
   useEffect(() => {
      const audioEl = audioRef.current;
      if (!audioEl) return;

      audioEl.muted = isMuted;

      if (isPlaying && currentTrack?.audioAssets) {
         audioEl.play().catch(() => { });
      } else {
         audioEl.pause();
      }
   }, [isPlaying, isMuted, currentTrack]);

   // Countdown timer effect + timeline cue triggers
   useEffect(() => {
      if (!isPlaying || timeLeft <= 0) return;

      const totalDuration = currentTrack?.duration || currentTrack?.durationSeconds || 180;
      const elapsedSec = totalDuration - timeLeft;

      if (Array.isArray(currentTrack?.timeline)) {
         const matchedEvent = currentTrack.timeline.find((ev) => ev.ts === elapsedSec);
         if (matchedEvent) {
            setActiveNote(matchedEvent);
         }
      }

      const timer = setInterval(() => {
         setTimeLeft((prev) => {
            if (prev <= 1) {
               clearInterval(timer);
               setIsPlaying(false);

               // Trigger automatic segue event on backend when song ends
               if (socket) {
                  console.log('Track finished. Triggering track.ended event...');
                  socket.emit('track.ended', { loungeId });
               }
               return 0;
            }
            return prev - 1;
         });
      }, 1000);

      return () => clearInterval(timer);
   }, [isPlaying, timeLeft, socket, loungeId, currentTrack]);

   // Format seconds into MM:SS
   const formatTime = (seconds) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
   };

   if (!currentTrack) {
      return (
         <div className="bg-[#2B124C] p-8 text-[#DFB6B2]/75 text-center w-full font-medium">
            No track currently playing
         </div>
      );
   }

   const totalDuration = currentTrack.duration || currentTrack.durationSeconds || 180;
   const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

   return (
      <div className="bg-[#2B124C] p-6 text-[#FBE4D8] w-full">
         <audio ref={audioRef} preload="metadata" />

         <div className="flex justify-between items-center gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#DFB6B2]">
               Now Playing
            </span>
            <div className="flex items-center gap-2">
               <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="text-xs bg-[#190019] hover:bg-[#522B5B] text-[#FBE4D8] px-2.5 py-1 rounded-lg border border-[#854F6C] cursor-pointer"
               >
                  {isPlaying ? 'Pause' : 'Play'}
               </button>
               <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  className="text-xs bg-[#190019] hover:bg-[#522B5B] text-[#DFB6B2] px-2.5 py-1 rounded-lg border border-[#854F6C] cursor-pointer"
               >
                  {isMuted ? 'Unmute' : 'Mute'}
               </button>
               <span className="text-xs text-[#DFB6B2]/80 font-mono">
                  {formatTime(timeLeft)} remaining
               </span>
            </div>
         </div>

         <div className="mb-4">
            <h3 className="text-lg font-bold truncate text-[#FBE4D8]">{currentTrack.title}</h3>
            <p className="text-sm text-[#DFB6B2]/80 truncate">{currentTrack.artist}</p>
         </div>

         {/* Track Progress Bar */}
         <div className="w-full bg-[#190019] h-2 rounded-full overflow-hidden mb-4">
            <div
               className="bg-gradient-to-r from-[#854F6C] to-[#DFB6B2] h-full transition-all duration-1000 linear"
               style={{ width: `${progressPercent}%` }}
            ></div>
         </div>

         {activeNote && (
            <div className="mb-4 bg-[#190019]/80 border border-[#854F6C] rounded-xl px-3.5 py-2.5 text-xs">
               <span className="uppercase tracking-wider font-semibold text-[#DFB6B2] mr-2">
                  [{activeNote.type.replace('_', ' ')}]
               </span>
               <span className="text-[#FBE4D8]">{activeNote.text}</span>
            </div>
         )}

         <div className="flex justify-between text-xs text-[#DFB6B2]/80 font-mono">
            <span>BPM: {currentTrack.acoustic?.bpm}</span>
            <span>Key: {currentTrack.acoustic?.camelotKey}</span>
         </div>
      </div>
   );
};

export default TrackPlayerTimer;