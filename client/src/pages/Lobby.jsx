import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosClient.js';

const Lobby = () => {
   const [loungeVibes, setLoungeVibes] = useState('');
   const [inviteCode, setInviteCode] = useState('');
   const [createError, setCreateError] = useState('');
   const [joinError, setJoinError] = useState('');
   const [creating, setCreating] = useState(false);
   const [joining, setJoining] = useState(false);

   // Available lounges state
   const [lounges, setLounges] = useState([]);
   const [loadingLounges, setLoadingLounges] = useState(true);

   const navigate = useNavigate();
   const storedUser = JSON.parse(localStorage.getItem('user') || '{}');

   const fetchLounges = async () => {
      setLoadingLounges(true);
      try {
         const { data } = await API.get('/lounges');
         setLounges(data?.data || []);
      } catch (err) {
         console.error('Failed to load lounges:', err);
      } finally {
         setLoadingLounges(false);
      }
   };

   useEffect(() => {
      fetchLounges();
   }, []);

   const handleLogout = () => {
      localStorage.clear();
      window.location.replace('/auth');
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
         if (newLoungeId) navigate(`/lounge/${newLoungeId}`);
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
         if (!targetLoungeId) throw new Error('Lounge not found');

         navigate(`/lounge/${targetLoungeId}`);
      } catch (err) {
         setJoinError(err.response?.data?.message || 'Invalid invite code');
      } finally {
         setJoining(false);
      }
   };

   return (
      <div className="min-h-screen bg-[#190019] text-[#FBE4D8] p-6 md:p-10">
         {/* Header */}
         <header className="max-w-4xl mx-auto flex justify-between items-center mb-10 border-b border-[#522B5B]/70 pb-5">
            <div>
               <h1 className="text-3xl font-black tracking-tight text-[#FBE4D8]">AI DJ Lounge</h1>
               <p className="text-sm text-[#DFB6B2]/80 mt-1">
                  Welcome back, <strong className="text-[#FBE4D8]">{storedUser.username || 'DJ'}</strong>
               </p>
            </div>
            <button
               onClick={handleLogout}
               className="text-xs bg-[#DFB6B2] hover:bg-[#FBE4D8] text-[#190019] px-4 py-2 rounded-xl font-bold transition cursor-pointer"
            >
               Logout
            </button>
         </header>

         <main className="max-w-4xl mx-auto space-y-6">
            {/* Top Row: Create vs Join by Code */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {/* Create Lounge Card */}
               <div className="bg-[#2B124C] border border-[#522B5B] rounded-2xl p-6 shadow-xl">
                  <h2 className="text-xl font-bold mb-1">Create a Lounge</h2>
                  <p className="text-xs text-[#DFB6B2]/80 mb-5">
                     Start your own room and share the invite code with friends.
                  </p>

                  {createError && (
                     <div className="mb-4 text-xs bg-red-500/20 border border-red-400/50 text-red-200 p-2.5 rounded-lg">
                        {createError}
                     </div>
                  )}

                  <form onSubmit={handleCreateLounge} className="space-y-4">
                     <input
                        type="text"
                        value={loungeVibes}
                        onChange={(e) => setLoungeVibes(e.target.value)}
                        placeholder="e.g. Late Night Lo-Fi, EDM Party"
                        required
                        className="w-full bg-[#190019] border border-[#522B5B] rounded-xl px-4 py-2.5 text-sm text-[#FBE4D8] placeholder-[#854F6C] focus:outline-none focus:border-[#DFB6B2]"
                     />
                     <button
                        type="submit"
                        disabled={creating}
                        className="w-full bg-[#854F6C] hover:bg-[#522B5B] text-[#FBE4D8] font-bold py-2.5 rounded-xl text-sm transition cursor-pointer disabled:opacity-50"
                     >
                        {creating ? 'Creating...' : '+ Launch Lounge'}
                     </button>
                  </form>
               </div>

               {/* Join Lounge Card */}
               <div className="bg-[#2B124C] border border-[#522B5B] rounded-2xl p-6 shadow-xl">
                  <h2 className="text-xl font-bold mb-1">Join by Invite Code</h2>
                  <p className="text-xs text-[#DFB6B2]/80 mb-5">
                     Enter the 6-character invite code from your friend&apos;s room.
                  </p>

                  {joinError && (
                     <div className="mb-4 text-xs bg-red-500/20 border border-red-400/50 text-red-200 p-2.5 rounded-lg">
                        {joinError}
                     </div>
                  )}

                  <form onSubmit={handleJoinLounge} className="space-y-4">
                     <input
                        type="text"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="e.g. a1b2c3"
                        required
                        className="w-full bg-[#190019] border border-[#522B5B] rounded-xl px-4 py-2.5 text-sm text-[#FBE4D8] font-mono tracking-widest placeholder-[#854F6C] focus:outline-none focus:border-[#DFB6B2]"
                     />
                     <button
                        type="submit"
                        disabled={joining}
                        className="w-full bg-[#DFB6B2] hover:bg-[#FBE4D8] text-[#190019] font-bold py-2.5 rounded-xl text-sm transition cursor-pointer disabled:opacity-50"
                     >
                        {joining ? 'Joining...' : 'Enter Room'}
                     </button>
                  </form>
               </div>
            </div>

            {/* Bottom Card: Available Lounges */}
            <div className="bg-[#2B124C] border border-[#522B5B] rounded-2xl p-6 shadow-xl">
               <div className="flex justify-between items-center mb-4">
                  <div>
                     <h2 className="text-xl font-bold">Available Lounges</h2>
                     <p className="text-xs text-[#DFB6B2]/80">Jump straight into an active room</p>
                  </div>
                  <button
                     onClick={fetchLounges}
                     className="text-xs bg-[#190019] hover:bg-[#522B5B] text-[#DFB6B2] px-3 py-1.5 rounded-lg border border-[#522B5B] transition cursor-pointer"
                  >
                     Refresh
                  </button>
               </div>

               {loadingLounges ? (
                  <p className="text-sm text-[#DFB6B2]/70 py-6 text-center">Loading lounges...</p>
               ) : lounges.length === 0 ? (
                  <p className="text-sm text-[#DFB6B2]/70 py-6 text-center italic">
                     No lounges yet—create the first one above!
                  </p>
               ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     {lounges.map((lounge) => (
                        <div
                           key={lounge._id}
                           className="bg-[#190019]/70 border border-[#522B5B] rounded-xl p-4 flex justify-between items-center gap-3"
                        >
                           <div className="min-w-0">
                              <h3 className="font-bold text-sm text-[#FBE4D8] truncate">
                                 {lounge.loungeVibes || 'Untitled Lounge'}
                              </h3>
                              <p className="text-xs text-[#DFB6B2]/75 mt-0.5">
                                 Host: {lounge.hostId?.username || 'DJ'}
                                 {lounge.inviteCode && (
                                    <span className="ml-2 font-mono text-[#854F6C]">• {lounge.inviteCode}</span>
                                 )}
                              </p>
                           </div>
                           <button
                              onClick={() => navigate(`/lounge/${lounge._id}`)}
                              className="shrink-0 text-xs bg-[#DFB6B2] hover:bg-[#FBE4D8] text-[#190019] font-bold px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                           >
                              Join
                           </button>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         </main>
      </div>
   );
};

export default Lobby;