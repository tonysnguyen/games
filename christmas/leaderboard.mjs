import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth, signInAnonymously} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore, collection, doc, runTransaction, query, orderBy, startAfter, limit, getDocsFromServer} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app = initializeApp({
  projectId: 'tony-arcade',
  apiKey: 'AIzaSyCFW1U5NURzx9zNa0EQAjIJijTGwx4no7E',
  appId: '1:88041829355:web:56d7048e7c842d14e99fae'
}, 'gift-merge');
const auth = getAuth(app);
const db = getFirestore(app);
const scores = collection(db, 'giftMergeNextScores');
let signingIn;

export async function saveScore(player) {
  await auth.authStateReady();
  if (!auth.currentUser) {
    signingIn ??= signInAnonymously(auth).finally(() => { signingIn = null; });
    await signingIn;
  }
  const uid = auth.currentUser.uid;
  if (player && player.score > 0) {
    const ref = doc(scores, uid);
    await runTransaction(db, async tx => {
      const previous = (await tx.get(ref)).data();
      const score = Math.max(player.score, previous?.score || 0);
      if (previous?.score !== score || previous?.playerName !== player.name)
        tx.set(ref, {playerName: player.name, score});
    });
  }
  return uid;
}

export async function syncScores(player) {
  const uid = await saveScore(player);
  const [current, legacy] = await Promise.all([
    readScores(scores),
    readScores(collection(db, 'giftMergeScores')).catch(error => {
      if (error.code !== 'permission-denied') throw error;
      return [];
    })
  ]);
  const players = new Map();
  for (const row of [...current, ...legacy]) {
    const previous = players.get(row.id);
    const data = row.data();
    if (previous) previous.score = Math.max(previous.score, data.score);
    else players.set(row.id, {
      playerId: row.id === uid ? player?.playerId ?? uid : row.id,
      name: data.playerName,
      score: data.score
    });
  }
  return [...players.values()].sort((a, b) => b.score - a.score);
}

async function readScores(source) {
  const rows = [];
  let cursor;
  for (;;) {
    const constraints = [orderBy('score', 'desc')];
    if (cursor) constraints.push(startAfter(cursor));
    const page = await getDocsFromServer(query(source, ...constraints, limit(100)));
    rows.push(...page.docs);
    if (page.size < 100) return rows;
    cursor = page.docs[page.size - 1];
  }
}
