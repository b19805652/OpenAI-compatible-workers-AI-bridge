/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

let app: any = null;
let db: any = null;
let auth: any = null;
let isFirebaseConfigured = false;

if (firebaseConfig && firebaseConfig.apiKey !== "" && firebaseConfig.projectId !== "") {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");
    auth = getAuth(app);
    isFirebaseConfigured = true;
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
}

export { app, db, auth, isFirebaseConfigured };
export { GoogleAuthProvider, signInWithPopup, signOut };
