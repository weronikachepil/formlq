import { auth } from "@/lib/firebase";

/**
 * Tells the server something happened that someone should hear about (a push to their
 * devices). The server checks the caller may report it and works out who gets what
 * (app/api/notify). Fire and forget: a missed notification never breaks the action.
 */
export type NotifyEvent =
  | { type: "homework-assigned"; homeworkId: string }
  | { type: "homework-assigned-group"; assignId: string }
  | { type: "homework-submitted"; homeworkId: string }
  | { type: "homework-reviewed"; homeworkId: string }
  | { type: "student-joined"; tutorId: string };

export function notify(event: NotifyEvent): void {
  void (async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(event),
        keepalive: true,
      });
    } catch {
      /* offline or not configured: the action itself already succeeded */
    }
  })();
}
