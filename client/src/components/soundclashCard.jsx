import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const computeTallies = (votesMap = {}) => {
   const counts = {};
   const values = Object.values(votesMap || {});
   values.forEach((trackId) => {
      if (!trackId) return;
      const key = String(trackId);
      counts[key] = (counts[key] || 0) + 1;
   });
   return { counts, total: values.length };
};

const SoundclashCard = ({ loungeId, userId, candidates = [], endsAt, initialVotes }) => {
   const [votes, setVotes] = useState({});
   const [totalVotes, setTotalVotes] = useState(0);
   const [selectedTrackId, setSelectedTrackId] = useState(null);
   const [secondsLeft, setSecondsLeft] = useState(null);
   const [socket, setSocket] = useState(null);

   useEffect(() => {
      if (!initialVotes) return;
      const { counts, total } = computeTallies(initialVotes);
      setVotes(counts);
      setTotalVotes(total);
      if (initialVotes[String(userId)]) {
         setSelectedTrackId(String(initialVotes[String(userId)]));
      }
   }, [initialVotes, userId]);

   useEffect(() => {
      if (!endsAt) return;

      const updateRemaining = () => {
         const diff = Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 1000));
         setSecondsLeft(diff);
      };

      updateRemaining();
      const interval = setInterval(updateRemaining, 1000);
      return () => clearInterval(interval);
   }, [endsAt]);

   useEffect(() => {
      const newSocket = io('http://localhost:5000');
      setSocket(newSocket);

      newSocket.emit('join_lounge', { loungeId, userId });

      newSocket.on('vote_updated', (data) => {
         const votesMap = data?.votes || {};
         const { counts, total } = computeTallies(votesMap);
         setVotes(counts);
         setTotalVotes(total);

         if (votesMap[String(userId)]) {
            setSelectedTrackId(String(votesMap[String(userId)]));
         }
      });

      return () => newSocket.disconnect();
   }, [loungeId, userId]);

   const handleVote = (trackId) => {
      if (!socket || !trackId) return;
      const idStr = String(trackId);
      setSelectedTrackId(idStr);
      socket.emit('cast_vote', { loungeId, userId, trackId: idStr });
   };

   return (
      <div className="bg-[#2B124C] p-6 text-[#FBE4D8] w-full">
         <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h3 className="text-lg font-bold tracking-wide text-[#FBE4D8]">
               ⚡ Soundclash Live Battle
            </h3>

            <div className="flex items-center gap-2">
               {secondsLeft !== null && (
                  <span className="text-xs bg-[#190019] text-[#DFB6B2] px-3 py-1 rounded-full font-mono border border-[#854F6C]">
                     {secondsLeft}s left
                  </span>
               )}
               <span className="text-xs bg-[#522B5B] text-[#FBE4D8] px-3 py-1 rounded-full font-medium border border-[#854F6C]">
                  {totalVotes} {totalVotes === 1 ? 'Vote' : 'Votes'}
               </span>
            </div>
         </div>

         <div className="space-y-4">
            {candidates.map((item, idx) => {
               const isObject = item && typeof item === 'object';
               const trackId = String(isObject ? item._id : item || idx);
               const title = isObject && item.title ? item.title : `Candidate Track #${idx + 1}`;
               const artist = isObject && item.artist ? item.artist : 'Queue Contender';
               const bpm = isObject ? item.acoustic?.bpm : null;
               const camelotKey = isObject ? item.acoustic?.camelotKey : null;

               const trackVotes = votes[trackId] || 0;
               const percentage = totalVotes > 0 ? Math.round((trackVotes / totalVotes) * 100) : 0;
               const isSelected = selectedTrackId === trackId;

               return (
                  <div
                     key={trackId}
                     className={`bg-[#190019]/70 p-4 rounded-xl border transition-colors ${isSelected ? 'border-[#DFB6B2]' : 'border-[#522B5B]'
                        }`}
                  >
                     <div className="flex justify-between items-center gap-3 mb-2">
                        <div className="min-w-0">
                           <h4 className="font-semibold text-sm text-[#FBE4D8] truncate">
                              {title}
                           </h4>
                           <p className="text-xs text-[#DFB6B2]/80 truncate">
                              {artist}
                              {bpm ? ` • ${bpm} BPM` : ''}
                              {camelotKey ? ` • ${camelotKey}` : ''}
                           </p>
                        </div>
                        <button
                           onClick={() => handleVote(trackId)}
                           className={`shrink-0 text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer ${isSelected
                                 ? 'bg-[#854F6C] text-[#FBE4D8] border border-[#DFB6B2]'
                                 : 'bg-[#DFB6B2] hover:bg-[#FBE4D8] text-[#190019]'
                              }`}
                        >
                           {isSelected
                              ? `Voted ✓ (${percentage}%)`
                              : `Vote (${trackVotes} • ${percentage}%)`}
                        </button>
                     </div>

                     <div className="w-full bg-[#522B5B]/60 h-2 rounded-full overflow-hidden">
                        <div
                           className="bg-gradient-to-r from-[#854F6C] to-[#DFB6B2] h-full transition-all duration-300 ease-out"
                           style={{ width: `${percentage}%` }}
                        ></div>
                     </div>
                  </div>
               );
            })}
         </div>
      </div>
   );
};

export default SoundclashCard;