import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth, signInAnonymously} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore, collection, doc, runTransaction, query, orderBy, limit, getDocsFromServer} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app = initializeApp({
  projectId: 'tony-arcade',
  apiKey: 'AIzaSyCFW1U5NURzx9zNa0EQAjIJijTGwx4no7E',
  appId: '1:88041829355:web:56d7048e7c842d14e99fae'
}, 'gift-merge');
const auth = getAuth(app);
const db = getFirestore(app);
const scores = collection(db, 'giftMergeNextScores');
let signingIn;

export async function syncScores(player) {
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
  const top = await getDocsFromServer(query(scores, orderBy('score','desc'), limit(100)));
  return top.docs.map(row => ({
    playerId: row.id === uid ? player?.playerId : row.id,
    name: row.data().playerName || row.data().name,
    score: row.data().score
  }));
}
