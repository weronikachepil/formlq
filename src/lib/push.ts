"use client";

import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getMessaging, getToken, deleteToken, isSupported, onMessage } from "firebase/messaging";
import app, { db } from "@/lib/firebase";

/**
 * Push notifications on this device (Firebase Cloud Messaging). The device's token is
 * kept in users/{uid}/pushTokens/{id}; the server (/api/notify) sends to every token a
 * user has. iPhone delivers web push only to a site added to the home screen (iOS 16.4+).
 */

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
const TOKEN_KEY = "formlq-push-token";

export type PushState =
  | "unsupported" // this browser can't (or iPhone not installed to the home screen)
  | "unconfigured" // no VAPID key in this build
  | "blocked" // the user said no in the browser
  | "off"
  | "on";

/** A short, stable doc id for a token (tokens are long and may contain ':'). */
async function tokenId(token: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function pushState(): Promise<PushState> {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) return "unsupported";
  if (!(await isSupported().catch(() => false))) return "unsupported";
  if (!VAPID_KEY) return "unconfigured";
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && localStorage.getItem(TOKEN_KEY) ? "on" : "off";
}

async function registration() {
  return navigator.serviceWorker.register("/firebase-messaging-sw.js", { scope: "/" });
}

/** Asks for permission (call from a tap) and saves this device's token. */
export async function enablePush(uid: string): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "blocked" : "off";
  const token = await getToken(getMessaging(app), {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: await registration(),
  });
  if (!token) return "off";
  await setDoc(doc(db, "users", uid, "pushTokens", await tokenId(token)), {
    token,
    createdAt: serverTimestamp(),
    userAgent: navigator.userAgent.slice(0, 200),
  });
  localStorage.setItem(TOKEN_KEY, token);
  return "on";
}

/** Stops notifications on this device. */
export async function disablePush(uid: string): Promise<PushState> {
  const token = localStorage.getItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
  if (token) {
    await deleteDoc(doc(db, "users", uid, "pushTokens", await tokenId(token))).catch(() => {});
    await deleteToken(getMessaging(app)).catch(() => {});
  }
  return "off";
}

/**
 * While formlq is open the browser shows nothing by itself: show it through the
 * service worker, the same as when closed. Returns an unsubscribe.
 */
export async function listenForeground(): Promise<() => void> {
  if ((await pushState()) !== "on") return () => {};
  const reg = await registration();
  return onMessage(getMessaging(app), (m) => {
    const n = m.notification;
    if (!n?.title) return;
    void reg.showNotification(n.title, {
      body: n.body,
      icon: "/icons/icon-192.png",
      data: { link: m.fcmOptions?.link },
    });
  });
}
