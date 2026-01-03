import { db } from '../config/firebase';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';

// Log sistemi
export const addLog = async (action, details, source = 'dashboard') => {
  try {
    await addDoc(collection(db, 'logs'), {
      action,
      details,
      source,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error('Log eklenemedi:', error);
  }
};

// Ligler
export const createLeague = async (leagueData) => {
  const docRef = await addDoc(collection(db, 'leagues'), {
    ...leagueData,
    createdAt: serverTimestamp()
  });
  await addLog('Lig Oluşturuldu', `${leagueData.name} - ${leagueData.game}`);
  return docRef.id;
};

export const getLeagues = async () => {
  const snapshot = await getDocs(collection(db, 'leagues'));
  const leagues = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
  // Her lig için oyuncu sayısını hesapla
  const leaguesWithPlayerCount = await Promise.all(
    leagues.map(async (league) => {
      const lolSnapshot = await getDocs(collection(db, 'lolLeague'));
      const tftSnapshot = await getDocs(collection(db, 'tftLeague'));
      
      const playerCount = league.game === 'lol' 
        ? lolSnapshot.docs.length 
        : tftSnapshot.docs.length;
      
      return { ...league, playerCount };
    })
  );
  
  return leaguesWithPlayerCount;
};

export const deleteLeague = async (leagueId, leagueName) => {
  await deleteDoc(doc(db, 'leagues', leagueId));
  await addLog('Lig Silindi', leagueName);
};

// Oyuncular
export const getPlayers = async () => {
  const snapshot = await getDocs(collection(db, 'players'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const addPlayerToLeague = async (leagueId, playerData) => {
  const docRef = await addDoc(collection(db, 'leaguePlayers'), {
    leagueId,
    ...playerData,
    wins: 0,
    losses: 0,
    joinedAt: serverTimestamp()
  });
  await addLog('Oyuncu Eklendi', `${playerData.username} - Lig: ${leagueId}`);
  return docRef.id;
};

export const getLeaguePlayers = async (leagueId) => {
  const snapshot = await getDocs(collection(db, 'players'));
  const players = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
  if (leagueId === 'all') {
    return players;
  }
  
  return players.filter(p => p.leagues?.includes(leagueId));
};

// Leaderboard
export const getLolLeaderboard = async () => {
  const snapshot = await getDocs(collection(db, 'lolLeague'));
  const players = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return players
    .map((p, index) => ({
      rank: index + 1,
      name: p.username || 'Unknown',
      wins: p.wins || 0,
      losses: p.losses || 0,
      winRate: p.wins && (p.wins + p.losses) ? Math.round((p.wins / (p.wins + p.losses)) * 100) : 0,
      totalMatches: (p.wins || 0) + (p.losses || 0)
    }))
    .sort((a, b) => b.winRate - a.winRate);
};

export const getTftLeaderboard = async () => {
  const snapshot = await getDocs(collection(db, 'tftLeague'));
  const players = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return players
    .map((p, index) => ({
      rank: index + 1,
      name: p.username || 'Unknown',
      avgRank: p.avgRank || 0,
      totalMatches: p.gamesPlayed || 0,
      bestRank: p.bestRank || 8
    }))
    .sort((a, b) => a.avgRank - b.avgRank);
};

// Maçlar
export const createMatch = async (matchData) => {
  const docRef = await addDoc(collection(db, 'matches'), {
    ...matchData,
    status: 'scheduled',
    winner: null,
    participants: [],
    createdAt: serverTimestamp()
  });
  await addLog('Maç Oluşturuldu', `${matchData.game} - ${matchData.gameMode} - ${matchData.timing}`);
  return docRef.id;
};

export const getMatches = async () => {
  const q = query(collection(db, 'matches'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const updateMatchResult = async (matchId, winner, placements = null) => {
  await updateDoc(doc(db, 'matches', matchId), {
    status: 'completed',
    winner,
    placements,
    completedAt: serverTimestamp()
  });
  await addLog('Maç Sonucu Girildi', `Match ID: ${matchId} - Kazanan: ${winner}`);
};

export const deleteEmptyMatches = async () => {
  const snapshot = await getDocs(collection(db, 'matches'));
  let count = 0;
  
  for (const docSnap of snapshot.docs) {
    const match = docSnap.data();
    if (match.status === 'scheduled' && (!match.participants || match.participants.length === 0)) {
      await deleteDoc(doc(db, 'matches', docSnap.id));
      count++;
    }
  }
  
  await addLog('Boş Maçlar Silindi', `${count} maç silindi`);
  return count;
};

// Loglar
export const getLogs = async (limitCount = 100) => {
  const q = query(collection(db, 'logs'), orderBy('timestamp', 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
