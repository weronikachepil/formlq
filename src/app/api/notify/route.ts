import { NextResponse } from "next/server";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, Timestamp, type Firestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { adminApp } from "@/lib/server/admin";

/**
 * Push notifications for things that just happened (lib/notify.ts calls this after the
 * write). The caller is identified by their Firebase ID token and must be the party who
 * could have done it: the tutor for assigning / checking homework, the student for
 * handing it in or joining. The recipient and the text are worked out here from the data,
 * never taken from the request.
 */
export const runtime = "nodejs";

type Event =
  | { type: "homework-assigned"; homeworkId: string }
  | { type: "homework-assigned-group"; assignId: string }
  | { type: "homework-submitted"; homeworkId: string }
  | { type: "homework-reviewed"; homeworkId: string }
  | { type: "student-joined"; tutorId: string };

interface Push {
  to: string;
  title: string;
  body: string;
  link: string;
}

interface HomeworkDoc {
  tutorId: string;
  studentId: string;
  studentName?: string;
  title?: string;
  status?: string;
  maxScore?: number;
  review?: { score: number | null; returned?: boolean } | null;
}

const isId = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(v);

export async function POST(req: Request) {
  const app = adminApp();
  if (!app) return NextResponse.json({ ok: false, reason: "not configured" }, { status: 503 });

  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ ok: false }, { status: 401 });
  let uid: string;
  try {
    uid = (await getAuth(app).verifyIdToken(token)).uid;
  } catch {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let event: Event;
  try {
    event = (await req.json()) as Event;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const db = getFirestore(app);
  const pushes = await pushesFor(db, uid, event);
  if (pushes === null) return NextResponse.json({ ok: false }, { status: 403 });

  // The same event at most once a minute (double taps, retries, or someone repeating calls).
  const key = `${event.type}_${"homeworkId" in event ? event.homeworkId : "assignId" in event ? event.assignId : `${event.tutorId}_${uid}`}`;
  const logRef = db.collection("notifyLog").doc(key);
  const fresh = await db.runTransaction(async (tx) => {
    const last = (await tx.get(logRef)).data()?.at as Timestamp | undefined;
    if (last && Date.now() - last.toMillis() < 60_000) return false;
    tx.set(logRef, { at: Timestamp.now(), by: uid });
    return true;
  });
  if (!fresh) return NextResponse.json({ ok: true, sent: 0, skipped: "recent" });

  // Push links must be absolute (https in production).
  const origin = new URL(req.url).origin;
  let sent = 0;
  for (const p of pushes) sent += await send(db, app, { ...p, link: new URL(p.link, origin).href });
  return NextResponse.json({ ok: true, sent });
}

async function homework(db: Firestore, id: unknown): Promise<HomeworkDoc | null> {
  if (!isId(id)) return null;
  const snap = await db.collection("homework").doc(id).get();
  return snap.exists ? (snap.data() as HomeworkDoc) : null;
}

const hwTitle = (hw: HomeworkDoc) => hw.title?.trim() || "Домашнє завдання";

/** What to send for this event, or null when the caller may not report it. */
async function pushesFor(db: Firestore, uid: string, e: Event): Promise<Push[] | null> {
  switch (e?.type) {
    case "homework-assigned": {
      const hw = await homework(db, e.homeworkId);
      if (!hw || hw.tutorId !== uid) return null;
      return [{ to: hw.studentId, title: "Нове домашнє", body: hwTitle(hw), link: `/dashboard/homework/${e.homeworkId}` }];
    }
    case "homework-assigned-group": {
      if (!isId(e.assignId)) return null;
      const snap = await db.collection("homework").where("assignId", "==", e.assignId).where("tutorId", "==", uid).get();
      return snap.docs.map((d) => {
        const hw = d.data() as HomeworkDoc;
        return { to: hw.studentId, title: "Нове домашнє", body: hwTitle(hw), link: `/dashboard/homework/${d.id}` };
      });
    }
    case "homework-submitted": {
      const hw = await homework(db, e.homeworkId);
      if (!hw || hw.studentId !== uid || hw.status !== "completed") return null;
      const who = hw.studentName?.trim() || "Учень";
      return [{ to: hw.tutorId, title: "Домашнє здано", body: `${who}: ${hwTitle(hw)}`, link: `/tutor/homework/${e.homeworkId}` }];
    }
    case "homework-reviewed": {
      const hw = await homework(db, e.homeworkId);
      if (!hw || hw.tutorId !== uid || !hw.review) return null;
      const r = hw.review;
      const body = r.returned
        ? `${hwTitle(hw)} — повернуто на доопрацювання`
        : r.score != null && hw.maxScore
          ? `${hwTitle(hw)} — ${r.score} з ${hw.maxScore}`
          : hwTitle(hw);
      return [{ to: hw.studentId, title: r.returned ? "Домашнє треба доробити" : "Домашнє перевірено", body, link: `/dashboard/homework/${e.homeworkId}` }];
    }
    case "student-joined": {
      if (!isId(e.tutorId)) return null;
      const link = await db.collection("tutorStudents").doc(`${e.tutorId}_${uid}`).get();
      if (!link.exists) return null;
      const name = (link.data()?.studentName as string | undefined)?.trim() || "Новий учень";
      return [{ to: e.tutorId, title: "Новий учень", body: `${name} приєднується до ваших учнів`, link: `/tutor/students/${uid}` }];
    }
    default:
      return null;
  }
}

/** Sends to every device of the recipient; forgets tokens the push service no longer knows. */
async function send(db: Firestore, app: NonNullable<ReturnType<typeof adminApp>>, p: Push): Promise<number> {
  if (!isId(p.to)) return 0;
  const tokensCol = db.collection("users").doc(p.to).collection("pushTokens");
  const snap = await tokensCol.get();
  if (snap.empty) return 0;
  const docs = snap.docs.filter((d) => typeof d.data().token === "string");
  const res = await getMessaging(app).sendEachForMulticast({
    tokens: docs.map((d) => d.data().token as string),
    notification: { title: p.title, body: p.body },
    webpush: {
      notification: { icon: "/icons/icon-192.png", badge: "/icons/icon-192.png" },
      fcmOptions: { link: p.link },
    },
  });
  await Promise.all(
    res.responses.map((r, i) => {
      const code = r.error?.code ?? "";
      if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
        return docs[i]!.ref.delete();
      }
    }),
  );
  return res.successCount;
}
