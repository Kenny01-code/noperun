import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  query,
  orderBy,
  limit,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const config = window.CONFIG || {};
const status = (message) => { if ($("msg")) $("msg").textContent = message; };
const localBest = () => {
  try { return Math.max(0, Number(localStorage.getItem("nope-endless")) || 0); }
  catch { return 0; }
};

function getLocalRunner() {
  let runner = {};
  try { runner = JSON.parse(localStorage.getItem("nope-me") || "{}") || {}; }
  catch { runner = {}; }
  if (typeof runner !== "object" || Array.isArray(runner)) runner = {};

  if (!runner.id) {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(6);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    runner.id = Array.from(bytes, (value) => alphabet[value % alphabet.length]).join("");
  }
  if (typeof runner.hue !== "number") runner.hue = Math.floor(Math.random() * 360);
  try { localStorage.setItem("nope-me", JSON.stringify(runner)); } catch {}
  return runner;
}

const runner = getLocalRunner();
let auth;
let db;
let activeUser = null;
let profile = null;
let busy = false;

function explainError(error) {
  const messages = {
    "auth/email-already-in-use": "That email already has an account. Log in instead.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/weak-password": "Use a password with at least 8 characters.",
    "auth/too-many-requests": "Too many attempts. Try again later.",
    "auth/unauthorized-domain": "This website is not authorised in Firebase. Add its domain under Authentication settings.",
    "permission-denied": "Firestore blocked this request. Publish the rules in firestore.rules from Firebase Console.",
    "unavailable": "Firebase is temporarily unavailable. Check your connection and try again."
  };
  return messages[error?.code] || error?.message || "Something went wrong. Please try again.";
}

// The original page uses the same dialog for sign-in and sign-up.
// Add a display-name field without changing the existing page markup.
if ($("out") && $("em") && !$("newName")) {
  const nameInput = document.createElement("input");
  nameInput.id = "newName";
  nameInput.type = "text";
  nameInput.maxLength = 12;
  nameInput.placeholder = "Player name (for new accounts)";
  nameInput.setAttribute("aria-label", "Player name for new accounts");
  nameInput.autocomplete = "nickname";
  $("out").insertBefore(nameInput, $("em"));
}

function showAccount() {
  const signedIn = !!activeUser;
  if ($("out")) $("out").hidden = signedIn;
  if ($("me")) $("me").hidden = !signedIn;
  if ($("acct")) $("acct").textContent = signedIn ? "My profile" : "Log in";

  if (signedIn) {
    $("nm").value = profile?.name || activeUser.displayName || "";
    const best = Number(profile?.best) || localBest();
    $("info").textContent = `${activeUser.email || "Signed in"} · Friend code ${runner.id} · Best ${best} m`;
  }
}

async function refreshLeaderboard() {
  const board = $("board");
  if (!board || !db) return;
  try {
    const result = await getDocs(query(collection(db, "players"), orderBy("best", "desc"), limit(10)));
    if (result.empty) {
      board.textContent = "No scores yet. Be the first to run!";
      return;
    }
    board.replaceChildren(...result.docs.map((entry) => {
      const data = entry.data();
      const item = document.createElement("li");
      item.textContent = `${data.name || "Runner"}: ${Number(data.best) || 0} m`;
      return item;
    }));
  } catch (error) {
    board.textContent = "Leaderboard unavailable. " + explainError(error);
  }
}

async function ensurePlayerProfile(user, preferredName = "") {
  const playerRef = doc(db, "players", user.uid);
  const before = await getDoc(playerRef);
  const existing = before.exists() ? before.data() : null;
  const fallback = (preferredName || user.displayName || user.email?.split("@")[0] || "Runner")
    .trim().slice(0, 12) || "Runner";
  const name = (existing?.name || fallback).slice(0, 12);
  const best = Math.max(localBest(), Number(existing?.best) || 0);

  if (!existing) {
    await setDoc(playerRef, {
      name,
      best,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } else {
    const changes = {};
    if (!existing.name) changes.name = name;
    if (best > (Number(existing.best) || 0)) changes.best = best;
    if (Object.keys(changes).length) {
      changes.updatedAt = serverTimestamp();
      await updateDoc(playerRef, changes);
    }
  }

  const after = await getDoc(playerRef);
  profile = after.data() || { name, best };
  showAccount();
  await refreshLeaderboard();
}

async function createAccount() {
  if (busy) return;
  const name = $("newName")?.value.trim() || "";
  const email = $("em")?.value.trim() || "";
  const password = $("pw")?.value || "";
  if (!name || name.length > 12) return status("Choose a player name between 1 and 12 characters.");
  if (!email) return status("Enter your email address.");
  if (password.length < 8) return status("Use a password with at least 8 characters.");

  busy = true;
  status("Creating your account...");
  try {
    const credentials = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credentials.user, { displayName: name });
    activeUser = credentials.user;
    await ensurePlayerProfile(credentials.user, name);
    $("pw").value = "";
    status("Account created. Your player profile is ready.");
  } catch (error) {
    status(explainError(error));
  } finally {
    busy = false;
  }
}

async function logIn() {
  const email = $("em")?.value.trim() || "";
  const password = $("pw")?.value || "";
  if (!email || !password) return status("Enter your email and password.");
  status("Logging in...");
  try {
    const credentials = await signInWithEmailAndPassword(auth, email, password);
    activeUser = credentials.user;
    await ensurePlayerProfile(credentials.user);
    $("pw").value = "";
    status("You are logged in.");
  } catch (error) {
    status(explainError(error));
  }
}

async function saveProfile() {
  if (!activeUser) return status("Log in first.");
  const name = $("nm")?.value.trim() || "";
  if (!name || name.length > 12) return status("Choose a player name between 1 and 12 characters.");
  status("Saving profile...");
  try {
    await updateProfile(activeUser, { displayName: name });
    await updateDoc(doc(db, "players", activeUser.uid), {
      name,
      updatedAt: serverTimestamp()
    });
    profile = { ...profile, name };
    showAccount();
    await refreshLeaderboard();
    status("Profile saved.");
  } catch (error) {
    status(explainError(error));
  }
}

async function logOut() {
  try {
    await signOut(auth);
    profile = null;
    activeUser = null;
    showAccount();
    status("You have logged out.");
  } catch (error) {
    status(explainError(error));
  }
}

// Override the old Supabase button handlers only after the original page script runs.
$("in").onclick = logIn;
$("up").onclick = createAccount;
$("save").onclick = saveProfile;
$("bye").onclick = logOut;
$("acct").onclick = () => {
  showAccount();
  if (!$ ("dlg").open) $("dlg").showModal();
};

if (!config.apiKey || !config.authDomain || !config.projectId || !config.appId) {
  status("Firebase configuration is missing. Check config.js.");
} else {
  try {
    const app = initializeApp(config);
    auth = getAuth(app);
    db = getFirestore(app);
    onAuthStateChanged(auth, async (user) => {
      activeUser = user;
      profile = null;
      showAccount();
      if (user) {
        try { await ensurePlayerProfile(user); }
        catch (error) { status(explainError(error)); }
      } else {
        await refreshLeaderboard();
      }
    });
  } catch (error) {
    status(explainError(error));
  }
}
</script>
