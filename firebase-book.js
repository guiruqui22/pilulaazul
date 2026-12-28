// Firebase browser client. The named app does not enable Analytics or use game data.
export const PROJECT = {
  apiKey: "AIzaSyANv8NPgAoulw9CIv17bWKLhppCNZtcwX8",
  authDomain: "dominacaomundial-3a1b4.firebaseapp.com",
  databaseURL: "https://dominacaomundial-3a1b4-default-rtdb.firebaseio.com",
  projectId: "dominacaomundial-3a1b4",
  storageBucket: "dominacaomundial-3a1b4.firebasestorage.app",
  messagingSenderId: "1020898082414",
  appId: "1:1020898082414:web:04012540348cbec3de707f",
};
export const BOOK_ROOT = "pilulaazul/v1";
const PRESENCE_MS = 65000, COOLDOWN_MS = 30000;
const validId = /^[a-zA-Z0-9-]{8,60}$/;
const postShape = (p) =>
  p && typeof p.name === "string" && p.name.trim() && p.name.length <= 32 &&
  typeof p.message === "string" && p.message.trim() && p.message.length <= 240 &&
  Number.isFinite(p.now);

export function createBookClient(sdk, db, storage = {}, clock = Date.now) {
  const { ref, get, query, orderByKey, orderByValue, limitToLast, startAt,
    push, set, runTransaction, serverTimestamp } = sdk;
  // Every database reference is constructed below this dedicated namespace.
  const at = (path) => ref(db, BOOK_ROOT + "/" + path);
  let queue = Promise.resolve(), cached = {posts: [], visits: null, online: null};
  const saved = (key) => {try {return Number(storage[key]) || 0;} catch {return 0;}};
  const remember = (key, value) => {try {storage[key] = String(value);} catch {}};
  const readPosts = async () => {
    const snap = await get(query(at("posts"), orderByKey(), limitToLast(100)));
    const list = [];
    snap.forEach((child) => {
      const val = child.val();
      if (postShape(val)) list.push({...val, key: child.key});
    });
    return list.sort((a, b) => b.now - a.now || b.key.localeCompare(a.key));
  };
  async function checkStats(id) {
    const now = clock();
    const last = saved("pilulaFirebaseSeen");
    // Count a new visit after 65 seconds away, as in the former local API.
    if (!last || now - last > PRESENCE_MS || now < last) {
      try {
        const tx = await runTransaction(at("visits"), (v) =>
          v === null ? 1 : Number.isSafeInteger(v) && v >= 0 ? v + 1 : undefined,
          {applyLocally:false});
        if (tx.committed) {remember("pilulaFirebaseSeen", now);}
      } catch { /* Stats must not prevent use of the guestbook. */ }
    }
    try {
      await set(at("presence/" + id), serverTimestamp());
      remember("pilulaFirebaseSeen", now);
    } catch {}
    const [visits, online] = await Promise.allSettled([
      get(at("visits")),
      get(query(at("presence"), orderByValue(), startAt(now - PRESENCE_MS), limitToLast(500)))
    ]);
    return {
      visits: visits.status === "fulfilled"
        ? (Number.isSafeInteger(visits.value.val()) ? visits.value.val() : 0) : null,
      online: online.status === "fulfilled" ? online.value.size : null
    };
  }
  async function execute(action, id, fields) {
    if (!validId.test(id)) throw new Error("Invalid visitor");
    if (action !== "check" && action !== "post") throw new Error("Invalid action");
    if (action === "post") {
      const name = typeof fields.name === "string" ? fields.name.trim() : "";
      const message = typeof fields.message === "string" ? fields.message.trim() : "";
      if (!name || name.length > 32 || !message || message.length > 240)
        throw new Error("Invalid message");
      const now = clock(), last = saved("pilulaFirebasePosted");
      if (last && now >= last && now - last < COOLDOWN_MS) throw new Error("429");
      // Confirm the dedicated guestbook is readable before writing anything.
      cached.posts = await readPosts();
      const entry = push(at("posts"));
      await set(entry, {name, message, now: serverTimestamp()});
      remember("pilulaFirebasePosted", now);
      // The write has been acknowledged; a subsequent read failure must
      // not tell the visitor to resubmit the already-saved entry.
      try {cached.posts = await readPosts();}
      catch {cached.posts = [{name,message,now,key:entry.key}, ...cached.posts].slice(0, 100);}
    } else {
      cached.posts = await readPosts();
    }
    try {Object.assign(cached, await checkStats(id));} catch {}
    return {...cached, posts: cached.posts.slice(), unavailable:false};
  }
  return {
    request(action, id, fields = {}) {
      const result = queue.then(() => execute(action, id, fields));
      queue = result.catch(() => {});
      return result;
    }
  };
}
let connection;
export function connectBook(storage) {
  if (!connection) {
    connection = Promise.all([
      import("https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js")
    ]).then(([appSdk, dbSdk]) => {
      const name = "pilulaazul-guestbook";
      const app = appSdk.getApps().find((a) => a.name === name)
        || appSdk.initializeApp(PROJECT, name);
      return createBookClient(dbSdk, dbSdk.getDatabase(app), storage);
    }).catch((err) => {connection = undefined; throw err;});
  }
  return connection;
}
