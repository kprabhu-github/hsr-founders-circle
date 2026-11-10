"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AlertCircle, Camera, CameraOff, CheckCircle2, Search, UserPlus } from "lucide-react";
import { addWalkInAction, doorListAction, scanTicketAction, setCheckedInAction, type ScanView } from "@/app/admin/events/actions";
import { parseTicketInput } from "@/lib/events/checkin";

export interface DeskGuest { id: string; name: string; email: string; checkedIn: boolean; walkIn: boolean }

interface Props {
  eventId: string;
  guests: DeskGuest[];
  capacity: number | null;
  /** Why check-in isn't open right now, or null. */
  closedReason: string | null;
  /** From a QR link opened in a phone's camera app: put it in the box, ready to confirm. */
  initialCode: string | null;
}

const SCAN_EVERY_MS = 300;
const REFRESH_EVERY_MS = 30_000;

type Banner = { id: number; tone: "ok" | "warn" | "error"; title: string; detail?: string; undoId?: string };
type BannerBody = Omit<Banner, "id">;

function bannerFor(r: ScanView): BannerBody {
  switch (r.kind) {
    case "checked_in": return { tone: "ok", title: `Checked in: ${r.name}`, undoId: r.registrationId };
    case "already": return { tone: "warn", title: `${r.name} is already checked in`, detail: `Since ${new Date(r.at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}.` };
    case "not_confirmed": return { tone: "error", title: `${r.name} doesn't have a confirmed place`, detail: `Their status: ${r.status}. Check the guest list.` };
    case "wrong_event": return { tone: "error", title: "This ticket is for a different event", detail: r.otherTitle ? `It's for ${r.otherTitle}.` : undefined };
    case "not_found": return { tone: "error", title: "No ticket with that code" };
    case "invalid": return { tone: "error", title: "That isn't a Founder Circle ticket", detail: "Codes are 10 letters and numbers, like ABCD-EFGH-JK." };
    case "closed": return { tone: "error", title: r.message };
    case "error": return { tone: "error", title: r.message };
  }
}

type Detector = (source: HTMLVideoElement) => Promise<string | null>;
type NativeDetector = { new (o: { formats: string[] }): { detect(s: CanvasImageSource): Promise<{ rawValue: string }[]> }; getSupportedFormats?: () => Promise<string[]> };

/** The browser's own QR reader when it really supports QR codes (Chrome, Android); jsQR otherwise (Safari, iPhone). */
async function makeDetector(canvas: HTMLCanvasElement): Promise<Detector> {
  const Native = (globalThis as unknown as { BarcodeDetector?: NativeDetector }).BarcodeDetector;
  if (Native) {
    try {
      const formats = (await Native.getSupportedFormats?.()) ?? [];
      if (formats.includes("qr_code")) {
        const detector = new Native({ formats: ["qr_code"] });
        return async (video) => (await detector.detect(video))[0]?.rawValue ?? null;
      }
    } catch {
      // Fall through to jsQR.
    }
  }
  const { default: jsQR } = await import("jsqr");
  return async (video) => {
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) return null;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, w, h);
    return jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" })?.data ?? null;
  };
}

export default function CheckInDesk({ eventId, guests: initialGuests, capacity, closedReason, initialCode }: Props) {
  const [guests, setGuests] = useState(initialGuests);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [code, setCode] = useState(initialCode ?? "");
  const [query, setQuery] = useState("");
  const [walkInEmail, setWalkInEmail] = useState("");
  const [camera, setCamera] = useState<"off" | "starting" | "on" | "denied" | "insecure">("off");
  const [pending, start] = useTransition();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const loopRef = useRef(0); // each camera start gets a number; an older loop stops when it sees a newer one
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busyRef = useRef(false);
  const handledRef = useRef<string | null>(null); // the code last handled: ignored until a different one is seen
  const bannerId = useRef(0);

  const show = (b: BannerBody) => setBanner({ ...b, id: (bannerId.current += 1) });
  const checkedIn = guests.filter((g) => g.checkedIn).length;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? guests.filter((g) => g.name.toLowerCase().includes(q) || g.email.includes(q)) : guests;
  }, [guests, query]);

  const markLocal = (id: string, value: boolean) => setGuests((list) => list.map((g) => (g.id === id ? { ...g, checkedIn: value } : g)));

  // Desks on other phones check people in too: refresh the list every half minute.
  useEffect(() => {
    if (closedReason) return;
    const id = setInterval(() => {
      doorListAction(eventId).then((list) => { if (list) setGuests(list); }).catch(() => { /* try again next time */ });
    }, REFRESH_EVERY_MS);
    return () => clearInterval(id);
  }, [eventId, closedReason]);

  // Load the iPhone QR reader while the venue Wi-Fi is still good, not when the first guest arrives.
  useEffect(() => {
    if (!closedReason && !("BarcodeDetector" in globalThis)) void import("jsqr").catch(() => undefined);
  }, [closedReason]);

  const submitCode = useCallback(async (raw: string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      const r = await scanTicketAction(eventId, raw);
      show(bannerFor(r));
      if (r.kind === "checked_in") markLocal(r.registrationId, true);
      if (r.kind === "checked_in" || r.kind === "already") setCode("");
    } catch {
      show({ tone: "error", title: "Something went wrong. Try again." });
    } finally {
      busyRef.current = false;
    }
  }, [eventId]);

  const stopCamera = useCallback(() => {
    loopRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamera((c) => (c === "denied" || c === "insecure" ? c : "off"));
  }, []);

  // Stop the camera when leaving the page, and when the phone locks or switches apps.
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") stopCamera(); };
    document.addEventListener("visibilitychange", onHide);
    return () => { document.removeEventListener("visibilitychange", onHide); stopCamera(); };
  }, [stopCamera]);

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamera("insecure");
      return;
    }
    stopCamera();
    const loop = (loopRef.current += 1);
    setCamera("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      stream.getVideoTracks().forEach((t) => t.addEventListener("ended", stopCamera));
      const video = videoRef.current;
      if (!video || !canvasRef.current) throw new Error("no video element");
      video.srcObject = stream;
      await video.play();
      const detect = await makeDetector(canvasRef.current);
      if (loop !== loopRef.current) return; // stopped while starting
      setCamera("on");
      const tick = async () => {
        if (loop !== loopRef.current || !streamRef.current) return;
        try {
          const value = await detect(video);
          if (value && parseTicketInput(value) && value !== handledRef.current) {
            handledRef.current = value;
            await submitCode(value);
          }
        } catch {
          // A frame that can't be read is normal; keep scanning.
        }
        if (loop === loopRef.current) timerRef.current = setTimeout(tick, SCAN_EVERY_MS);
      };
      void tick();
    } catch {
      // Turn the camera off properly if it started but something after it failed.
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCamera("denied");
    }
  };

  const toggle = (g: DeskGuest) => start(async () => {
    try {
      const r = await setCheckedInAction(eventId, g.id, !g.checkedIn);
      if (r.ok) markLocal(g.id, !g.checkedIn);
      show({ tone: r.ok ? (g.checkedIn ? "warn" : "ok") : "error", title: r.message });
    } catch {
      show({ tone: "error", title: "Something went wrong. Try again." });
    }
  });

  const undo = (id: string) => start(async () => {
    try {
      const r = await setCheckedInAction(eventId, id, false);
      if (r.ok) { markLocal(id, false); handledRef.current = null; }
      show({ tone: r.ok ? "warn" : "error", title: r.message });
    } catch {
      show({ tone: "error", title: "Something went wrong. Try again." });
    }
  });

  const walkIn = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      try {
        const r = await addWalkInAction(eventId, walkInEmail);
        show({ tone: r.ok ? "ok" : "error", title: r.message });
        const added = r.ok ? r.guest : undefined;
        if (added) {
          setWalkInEmail("");
          setGuests((list) => {
            const before = list.find((g) => g.id === added.id);
            return [...list.filter((g) => g.id !== added.id), { id: added.id, name: added.name, email: added.email, checkedIn: true, walkIn: before?.walkIn || added.walkIn }];
          });
        }
      } catch {
        show({ tone: "error", title: "Something went wrong. Try again." });
      }
    });
  };

  if (closedReason) return <p className="cc-note">{closedReason}</p>;

  return (
    <div className="desk">
      <p className="desk-count"><strong>{checkedIn}</strong> of {guests.length} confirmed guests checked in{capacity !== null ? ` · capacity ${capacity}` : ""}</p>

      {/* One live region; the key makes a repeated message (e.g. two bad codes in a row) announce again. */}
      <div className="desk-banner-slot" aria-live="assertive" aria-atomic="true">
        {banner && (
          <div key={banner.id} className={`desk-banner is-${banner.tone}`}>
            {banner.tone === "ok" ? <CheckCircle2 size={22} aria-hidden="true" /> : <AlertCircle size={22} aria-hidden="true" />}
            <div><strong>{banner.title}</strong>{banner.detail && <span>{banner.detail}</span>}</div>
            {banner.undoId && <button type="button" className="text-button" onClick={() => undo(banner.undoId!)} aria-disabled={pending}>Undo</button>}
          </div>
        )}
      </div>

      <section className="desk-scan" aria-labelledby="scan-h">
        <h2 id="scan-h">Scan tickets</h2>
        <div className={`desk-video${camera === "on" ? " is-on" : ""}`}>
          <video ref={videoRef} playsInline muted aria-label="Camera view for scanning tickets" />
          <canvas ref={canvasRef} hidden />
          {camera !== "on" && (
            <button type="button" className="button button-red" onClick={startCamera} disabled={camera === "starting"}>
              <Camera size={16} aria-hidden="true" /> {camera === "starting" ? "Starting camera…" : "Start camera"}
            </button>
          )}
        </div>
        {camera === "on" && <button type="button" className="text-button" onClick={stopCamera}><CameraOff size={14} aria-hidden="true" /> Stop camera</button>}
        {camera === "denied" && <p className="form-error" role="alert">The camera isn&rsquo;t available. Allow camera access in the browser, or type the code below. You can also scan a ticket with the phone&rsquo;s own camera app.</p>}
        {camera === "insecure" && <p className="form-error" role="alert">The camera only works when the site is opened over https. Type the code below, or scan with the phone&rsquo;s own camera app.</p>}

        <form className="desk-code" onSubmit={(e) => { e.preventDefault(); void submitCode(code); }}>
          <label className="form-field" htmlFor="desk-code">Or type the ticket code
            <input id="desk-code" type="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCD-EFGH-JK" value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
          <button type="submit" className="button button-red" disabled={!code.trim()}>Check in</button>
        </form>
      </section>

      <section className="desk-list" aria-labelledby="list-h">
        <h2 id="list-h">Guest list</h2>
        <label className="desk-search" htmlFor="desk-search">
          <Search size={16} aria-hidden="true" /><span className="sr-only">Search guests</span>
          <input id="desk-search" type="search" placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <ul className="desk-guests">
          {shown.length === 0 && <li className="cc-note">No confirmed guests match.</li>}
          {shown.map((g) => (
            <li key={g.id} className={g.checkedIn ? "is-in" : undefined}>
              <div><strong>{g.name}</strong>{g.walkIn && <span className="cc-flag">Walk-in</span>}<small>{g.email}</small></div>
              {/* aria-disabled keeps focus on the button while a change is saving. */}
              <button type="button" className={`button ${g.checkedIn ? "button-light" : "button-red"} guest-action`} aria-disabled={pending} onClick={() => { if (!pending) toggle(g); }}>
                {g.checkedIn ? "Undo" : "Check in"}<span className="sr-only"> {g.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="desk-walkin" aria-labelledby="walkin-h">
        <h2 id="walkin-h">Walk-in</h2>
        <p className="cc-note">For someone at the door who has a member account but no place. They&rsquo;re confirmed and checked in if there&rsquo;s room.</p>
        <form className="desk-code" onSubmit={walkIn}>
          <label className="form-field" htmlFor="walkin-email">Their sign-in email
            <input id="walkin-email" type="email" autoComplete="off" value={walkInEmail} onChange={(e) => setWalkInEmail(e.target.value)} required />
          </label>
          <button type="submit" className="button button-light" disabled={pending}><UserPlus size={15} aria-hidden="true" /> Add and check in</button>
        </form>
      </section>
    </div>
  );
}
