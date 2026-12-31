/* Firebase 연결. 설정값은 Firebase Hosting이 자동으로 주는 주소(/__/firebase/init.json)에서 읽습니다. */
window.Store = (() => {
  const V = 'https://www.gstatic.com/firebasejs/13.5.1/';
  let appP, dbP, authP;
  const app = () => appP ??= (async () => {
    const [{ initializeApp }, res] = await Promise.all([import(V + 'firebase-app.js'), fetch('/__/firebase/init.json')]);
    if (!res.ok) throw new Error('firebase-not-connected');
    return initializeApp(await res.json());
  })();
  // 가벼운 lite 버전만 사용
  const db = () => dbP ??= (async () => { const [a, m] = await Promise.all([app(), import(V + 'firebase-firestore-lite.js')]); return { m, d: m.getFirestore(a) }; })();
  const auth = () => authP ??= (async () => { const [a, m] = await Promise.all([app(), import(V + 'firebase-auth.js')]); return { m, a: m.getAuth(a) }; })();
  const rows = s => s.docs.map(x => ({ id: x.id, ...x.data() }));
  return {
    async site() { const { m, d } = await db(); return (await m.getDoc(m.doc(d, 'site', 'main'))).data() || {}; },
    async saveSite(v) { const { m, d } = await db(); await m.setDoc(m.doc(d, 'site', 'main'), v, { merge: true }); },
    async list(name, publicOnly) {
      const { m, d } = await db(), c = m.collection(d, name);
      return rows(await m.getDocs(publicOnly ? m.query(c, m.where('published', '==', true)) : c));
    },
    async inquiries() { const { m, d } = await db(); return rows(await m.getDocs(m.query(m.collection(d, 'inquiries'), m.orderBy('createdAt', 'desc'), m.limit(200)))).map(r => ({ ...r, createdAt: r.createdAt?.toDate?.() })); },
    async save(name, id, v) { const { m, d } = await db(); if (id) await m.setDoc(m.doc(d, name, id), v); else await m.addDoc(m.collection(d, name), v); },
    async setStatus(id, status) { const { m, d } = await db(); await m.updateDoc(m.doc(d, 'inquiries', id), { status }); },
    async remove(name, id) { const { m, d } = await db(); await m.deleteDoc(m.doc(d, name, id)); },
    async sendInquiry(v) { const { m, d } = await db(); await m.addDoc(m.collection(d, 'inquiries'), { ...v, consent: true, status: 'new', createdAt: m.serverTimestamp() }); },
    async onUser(cb) {
      const { m, a } = await auth();
      m.onAuthStateChanged(a, async u => {
        if (!u) return cb(null);
        let ok = false;
        try { const { m: f, d } = await db(); ok = (await f.getDoc(f.doc(d, 'admins', u.uid))).exists(); } catch (e) { return cb({ email: u.email, uid: u.uid, admin: false, error: true }); }
        cb({ email: u.email, uid: u.uid, admin: ok });
      });
    },
    async login(email, pw) { const { m, a } = await auth(); await m.signInWithEmailAndPassword(a, email, pw); },
    async logout() { const { m, a } = await auth(); await m.signOut(a); },
  };
})();
