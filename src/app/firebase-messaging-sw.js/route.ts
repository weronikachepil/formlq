/**
 * The service worker that shows push notifications while formlq is closed. Served from
 * a route (not /public) so it gets the Firebase config from the environment.
 * FCM displays `notification` messages itself; a tap opens `fcmOptions.link`.
 */
export const dynamic = "force-static";

const FIREBASE_VERSION = "12.12.1";

export function GET() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  const js = `
importScripts("https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-messaging-compat.js");
firebase.initializeApp(${JSON.stringify(config)});
firebase.messaging();
// Notifications shown by the open page (lib/push listenForeground) carry data.link.
self.addEventListener("notificationclick", (e) => {
  const link = e.notification.data && e.notification.data.link;
  if (!link) return;
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      const win = wins.find((w) => "focus" in w);
      if (win) return win.navigate(link).then((w) => (w || win).focus());
      return self.clients.openWindow(link);
    }),
  );
});
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
`;
  return new Response(js, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
