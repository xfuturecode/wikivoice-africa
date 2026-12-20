"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  saveContribution,
  getContributions,
  deleteContribution,
  updateStatus,
  type Contribution,
} from "@/lib/db";
import {
  generateWikitexte,
  exportFileName,
  languageName,
  categoryLabel,
} from "@/lib/wikitexte";

const LANGUAGES = [
  { code: "sw", name: "Kiswahili" },
  { code: "en", name: "English" },
  { code: "ha", name: "Hausa" },
  { code: "yo", name: "Yorùbá" },
  { code: "wo", name: "Wolof" },
  { code: "ln", name: "Lingala" },
  { code: "lg", name: "Luganda" },
  { code: "ig", name: "Igbo" },
  { code: "zu", name: "Zulu" },
  { code: "xh", name: "Xhosa" },
  { code: "am", name: "Amharique" },
  { code: "fr", name: "Français" },
];

const CATEGORIES: { value: Contribution["category"]; label: string }[] = [
  { value: "pronunciation", label: "Prononciation" },
  { value: "definition", label: "Définition" },
  { value: "article_stub", label: "Ébauche d'article" },
];

const MIMES = ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"];

function pickMime(): string {
  if (typeof MediaRecorder === "undefined") return MIMES[MIMES.length - 1];
  return MIMES.find((m) => MediaRecorder.isTypeSupported(m)) || MIMES[MIMES.length - 1];
}

function extOf(mime: string): string {
  return mime.includes("ogg") ? "ogg" : "webm";
}

function mmss(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function RecordIllustration() {
  return (
    <svg
      width="160"
      height="140"
      viewBox="0 0 160 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id="blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <circle cx="88" cy="64" r="20" fill="#e0e7ff" />
      <rect x="78" y="46" width="20" height="36" rx="10" fill="#c7d2fe" />
      <circle cx="80" cy="90" r="2" fill="#c7d2fe" />
      <circle cx="92" cy="90" r="2" fill="#c7d2fe" />
      <circle cx="68" cy="94" r="2" fill="#c7d2fe" />
      <circle cx="104" cy="94" r="2" fill="#c7d2fe" />
      <rect x="24" y="116" width="16" height="14" rx="4" fill="#bfdbfe" opacity="0.5" />
      <rect x="120" y="116" width="16" height="14" rx="4" fill="#bfdbfe" opacity="0.5" />
      <rect x="44" y="122" width="20" height="8" rx="2" fill="#bfdbfe" opacity="0.4" />
      <rect x="96" y="122" width="20" height="8" rx="2" fill="#bfdbfe" opacity="0.4" />
    </svg>
  );
}

function EmptyQueueIllustration() {
  return (
    <svg
      width="160"
      height="140"
      viewBox="0 0 160 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="40" y="36" width="80" height="64" rx="8" fill="#f1f5f9" stroke="#e2e8f0" />
      <rect x="52" y="52" width="20" height="6" rx="2" fill="#cbd5e1" />
      <rect x="52" y="64" width="32" height="6" rx="2" fill="#cbd5e1" />
      <rect x="52" y="76" width="40" height="6" rx="2" fill="#cbd5e1" />
      <rect x="52" y="88" width="28" height="6" rx="2" fill="#cbd5e1" />
      <rect x="52" y="100" width="36" height="6" rx="2" fill="#cbd5e1" />
      <rect x="80" y="32" width="16" height="16" rx="4" fill="#bfdbfe" />
    </svg>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<"record" | "verify" | "queue">("record");
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" && navigator.onLine
  );
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Contribution["category"]>("pronunciation");
  const [transcript, setTranscript] = useState("");
  const [author, setAuthor] = useState("");
  const [licenseAccepted, setLicenseAccepted] = useState(false);

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [toast, setToast] = useState("");
  const [mime] = useState(pickMime);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const urlRef = useRef<string | null>(null);
  const verifyBlobRef = useRef<Blob | null>(null);
  const verifyDurationRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }, []);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const loadContributions = useCallback(async () => {
    const list = await getContributions();
    setContributions(list.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadContributions();
  }, [loadContributions]);

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " o";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " Ko";
    return (bytes / (1024 * 1024)).toFixed(1) + " Mo";
  };

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream, { mimeType: mime });
      mediaRecorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const b = new Blob(chunksRef.current, { type: mime });
        const url = URL.createObjectURL(b);
        urlRef.current = url;
        verifyBlobRef.current = b;
        verifyDurationRef.current = Math.max(
          1,
          Math.round((Date.now() - startTimeRef.current) / 1000)
        );
        setBlob(b);
        setPreviewUrl(url);
        setDuration(verifyDurationRef.current);
        setElapsed(0);
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        showToast("Enregistrement terminé");
      };
      rec.onerror = () => {
        setRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        showToast("Erreur d'enregistrement");
      };
      rec.start(100);
      startTimeRef.current = Date.now();
      setRecording(true);
      setBlob(null);
      setPreviewUrl(null);
      verifyBlobRef.current = null;
      setElapsed(0);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
      setDuration(0);
      // Timer: met à jour le compteur toutes les secondes pendant l'enregistrement
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
      showToast("Enregistrement en cours…");
    } catch (err) {
      showToast("Microphone indisponible : " + String((err as Error)?.message || err));
    }
  }, [mime, showToast]);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
  }, []);

  const toggleRecording = useCallback(() => {
    if (recording) stopRecording();
    else startRecording();
  }, [recording, stopRecording, startRecording]);

  const addToQueue = useCallback(async () => {
    if (!verifyBlobRef.current) {
      showToast("Aucun audio à enregistrer");
      return;
    }
    if (!title.trim()) { showToast("Saisissez un titre"); return; }
    if (!author.trim()) { showToast("Saisissez l'auteur Wikimedia"); return; }
    if (!licenseAccepted) { showToast("Acceptez la licence CC-BY-SA-4.0"); return; }

    const c: Contribution = {
      id: crypto.randomUUID(),
      title: title.trim(),
      language_code: selectedLang.code,
      language_name: selectedLang.name,
      category,
      audio_blob: verifyBlobRef.current,
      duration_sec: verifyDurationRef.current || duration,
      transcript_draft: transcript.trim(),
      author: author.trim(),
      license: "CC-BY-SA-4.0",
      status: "offline_pending",
      created_at: new Date().toISOString(),
    };
    await saveContribution(c);
    await loadContributions();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setPreviewUrl(null);
    verifyBlobRef.current = null;
    setBlob(null);
    setTitle("");
    setTranscript("");
    setAuthor("");
    setLicenseAccepted(false);
    setCategory("pronunciation");
    setScreen("queue");
    showToast("Ajouté à la file d'attente (hors-ligne)");
  }, [title, author, licenseAccepted, selectedLang, category, transcript, duration, loadContributions, showToast]);

  const downloadBlob = (c: Contribution) => {
    const ext = extOf(c.audio_blob.type);
    const name = exportFileName({ language_code: c.language_code, title: c.title, author: c.author }, ext);
    const url = URL.createObjectURL(c.audio_blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportItem = async (c: Contribution) => {
    downloadBlob(c);
    try {
      await navigator.clipboard.writeText(generateWikitexte(c));
      showToast("Audio téléchargé + wikitexte copié");
    } catch {
      showToast("Audio téléchargé (copie wikitexte bloquée)");
    }
    await updateStatus(c.id, "ready_to_export");
    await loadContributions();
  };

  const syncContribution = async (c: Contribution) => {
    if (!isOnline) {
      showToast("Connexion requise pour synchroniser");
      return;
    }
    setSyncingId(c.id);
    try {
      const wikitexte = generateWikitexte(c);
      const filename = exportFileName(
        { language_code: c.language_code, title: c.title, author: c.author },
        extOf(c.audio_blob.type)
      );

      // Tente l'upload vers l'API Wikimedia Commons.
      // Nécessite une authentification OAuth (en développement, roadmap).
      // En l'absence de token, l'API retourne 401/403.
      const response = await fetch("https://commons.wikimedia.org/w/api.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "WikiVoice-Africa/1.0 (https://wikivoice.vercel.app)",
        },
        body: new URLSearchParams({
          action: "upload",
          format: "json",
          filename,
          comment: "Upload via WikiVoice-Africa",
          text: wikitexte,
          ignorewarnings: "true",
        }),
      });

      const data = await response.json();

      if (response.ok && data.upload && data.upload.result === "Success") {
        await updateStatus(c.id, "synced");
        showToast("Synchronisé avec Wikimedia Commons");
      } else {
        await updateStatus(c.id, "sync_error");
        showToast(
          data.error?.info ||
            "Synchronisation directe indisponible (authentification OAuth requise — roadmap). Utilisez l'export manuel."
        );
      }
    } catch {
      await updateStatus(c.id, "sync_error");
      showToast("Erreur de synchronisation avec Commons");
    } finally {
      setSyncingId(null);
      await loadContributions();
    }
  };

  const exportAll = async () => {
    for (const c of contributions) await exportItem(c);
    showToast(`${contributions.length} contribution(s) exportée(s)`);
  };

  const removeItem = async (id: string) => {
    await deleteContribution(id);
    await loadContributions();
    showToast("Supprimé");
  };

  const timeLabel = recording ? mmss(elapsed) : mmss(duration);

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7v-2" />
            <path d="M12 19v3" />
            <path d="M8 23h8" />
          </svg>
          <span>WikiVoice-Africa</span>
        </div>
        <div className="status-row">
          <span className={`status-dot ${!isOnline ? "offline" : ""}`} aria-hidden="true"></span>
          {isOnline ? "En ligne" : "Mode hors-ligne"}
        </div>
      </div>

      <div className="shell">
        <div className="screen">
          {/* --- Écran 1 : Enregistrement --- */}
          {screen === "record" && (
            <>
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Langue</div>
                    <div className="card-subtitle">
                      Sélectionnez avant d'enregistrer
                    </div>
                  </div>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M13 2L7 12l4 2 7-13" />
                    <circle cx="2" cy="6" r="1" />
                    <circle cx="17" cy="13" r="1" />
                    <circle cx="16" cy="19" r="1" />
                    <circle cx="10" cy="3" r="1" />
                  </svg>
                </div>
                <select
                  className="select"
                  value={selectedLang.code}
                  onChange={(e) =>
                    setSelectedLang(LANGUAGES.find((l) => l.code === e.target.value) || selectedLang)
                  }
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name} ({l.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 16 }}>
                  <RecordIllustration />
                  <div style={{ textAlign: "left", opacity: 0.6, fontSize: 13 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{timeLabel}</div>
                    <div>Enregistrement en cours</div>
                  </div>
                </div>
                <div
                  className={`waveform ${recording ? "recording" : ""}`}
                  aria-hidden="true"
                >
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 5v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
                    <path d="M19 1h6l-5 5 5 5h-6" />
                    <path d="M12 13V1" />
                    <path d="M13 15v-2l-3 3" />
                    <path d="M11 13v2l3-3" />
                  </svg>
                </div>

                <div className="record-actions">
                  {recording ? (
                    <button className="btn btn-danger" onClick={stopRecording}>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="6" y="4" width="12" height="16" rx="2" />
                      </svg>
                      Arrêter
                    </button>
                  ) : blob ? (
                    <>
                      <button className="btn btn-ghost" onClick={toggleRecording}>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M1 4v16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6" />
                          <polyline points="14 2 4 6 8 2" />
                          <polyline points="14 22 4 20 8 22" />
                        </svg>
                        Re-enregistrer
                      </button>
                      <button className="btn btn-primary" onClick={() => setScreen("verify")}>
                        Suivant : métadonnées
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-primary" onClick={toggleRecording}>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M1 9v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9z" />
                        <path d="M12 3a9 9 0 0 1 9 9v9c0 2-1 3.5-2 4h-12c-1-.5-2-2-2-4V12a9 9 0 0 1 9-9z" />
                      </svg>
                      Appuyer pour parler
                    </button>
                  )}
                </div>

                {blob && previewUrl && (
                  <div className="player">
                    <audio controls src={previewUrl} />
                  </div>
                )}
              </div>
            </>
          )}

          {/* --- Écran 2 : Vérification & métadonnées --- */}
          {screen === "verify" && (
            <>
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Vérifier & métadonnées</div>
                    <div className="card-subtitle">
                      Écoutez, puis complétez avant d'ajouter à la file
                    </div>
                  </div>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 2a6 6 0 0 0-5.3 9h10.6a6 6 0 0 0-5.3-9z" />
                    <path d="M12 10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2z" />
                  </svg>
                </div>
                <div className="player">
                  <audio controls src={previewUrl ?? ""} autoPlay />
                </div>
              </div>

              <div className="field">
                <label className="field-label">Titre (mot ou article)</label>
                <input
                  className="input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ex. Jambo"
                />
              </div>

              <div className="field">
                <label className="field-label">Catégorie</label>
                <select
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Contribution["category"])}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field-label">Brouillon de transcription / résumé</label>
                <textarea
                  className="textarea"
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Texte transcrit ou résumé saisi…"
                />
              </div>

              <div className="field">
                <label className="field-label">Auteur Wikimedia</label>
                <input
                  className="input"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Nom d'utilisateur Wikimedia"
                />
              </div>

              <div className="checkbox-row" onClick={() => setLicenseAccepted(!licenseAccepted)}>
                <input
                  type="checkbox"
                  checked={licenseAccepted}
                  onChange={(e) => setLicenseAccepted(e.target.checked)}
                  readOnly
                />
                <span>
                  J'accepte de publier sous licence libre CC-BY-SA-4.0
                </span>
              </div>

              <div style={{ marginTop: 8 }}>
                <button
                  className="btn btn-primary"
                  onClick={addToQueue}
                  disabled={!previewUrl || !title.trim() || !author.trim() || !licenseAccepted}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="6" width="14" height="12" rx="2" />
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  </svg>
                  Ajouter à la file d'attente
                </button>
              </div>
              <button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => setScreen("record")}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Retour à l'enregistrement
              </button>
            </>
          )}

          {/* --- Écran 3 : File d'attente & synchronisation --- */}
          {screen === "queue" && (
            <>
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">File d'attente</div>
                    <div className="card-subtitle">
                      {contributions.length} enregistrement(s) conservé(s) hors-ligne
                    </div>
                  </div>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 6 14" />
                    <polyline points="14 6 6 12" />
                  </svg>
                </div>

                {contributions.length === 0 ? (
                  <div className="empty">
                    <EmptyQueueIllustration />
                    <div className="empty-title">Aucune contribution pour l'instant.</div>
                    <div style={{ opacity: 0.6, fontSize: 13 }}>
                      Enregistrez depuis l'écran d'accueil.
                    </div>
                  </div>
                ) : (
                  <div className="queue-list">
                    {contributions.map((c) => (
                      <div
                        key={c.id}
                        className={`queue-item ${c.status === "ready_to_export" ? "ready" : ""}`}
                      >
                        <div className="queue-item-header">
                          <div className="queue-title">{c.title}</div>
                          <span
                            className={`badge ${c.status === "ready_to_export" ? "badge-ready" : c.status === "synced" ? "badge-synced" : c.status === "sync_error" ? "badge-error" : "badge-pending"}`}
                          >
                            {c.status === "ready_to_export"
                              ? "Prêt à exporter"
                              : c.status === "synced"
                                ? "Synchronisé"
                                : c.status === "sync_error"
                                  ? "Erreur sync"
                                  : "Hors-ligne"}
                          </span>
                        </div>
                        <div className="queue-meta">
                          <span>{languageName(c.language_code)} · {categoryLabel(c.category)}</span>
                          <span>{mmss(c.duration_sec)}</span>
                          <span>{formatSize(c.audio_blob.size)}</span>
                          <span>{new Date(c.created_at).toLocaleString("fr-FR")}</span>
                        </div>
                          <div className="queue-actions">
                            {c.status === "ready_to_export" && isOnline ? (
                              <button
                                className="icon-btn"
                                onClick={() => syncContribution(c)}
                                disabled={syncingId === c.id}
                                title="Synchroniser avec Wikimedia Commons"
                              >
                                {syncingId === c.id ? (
                                  <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    style={{ animation: "spin 1s linear infinite" }}
                                  >
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 6v6m4 6v-6" />
                                  </svg>
                                ) : (
                                  <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                  </svg>
                                )}
                              </button>
                            ) : c.status === "ready_to_export" && !isOnline ? (
                              <button className="icon-btn" disabled title="Hors-ligne">
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="7 10 12 15 17 10" />
                                  <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                              </button>
                            ) : null}
                            <button
                              className="icon-btn"
                              onClick={() => exportItem(c)}
                              title="Télécharger l'audio + copier le wikitexte"
                            >
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                            </button>
                            <button
                              className="icon-btn danger"
                              onClick={() => removeItem(c.id)}
                              title="Supprimer"
                            >
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          </div>
                      </div>
                    ))}
                  </div>
                )}

                {contributions.length > 0 && (
                  <button className="export-all" onClick={exportAll}>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="12 4 8 8 12 12" />
                      <path d="M12 4v16" />
                    </svg>
                    Exporter tout (audio + wikitexte)
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <div className="footer-hint">
          WikiVoice-Africa · Fonctionne hors-ligne · Données conservées dans le navigateur
          (IndexedDB)
        </div>
      </div>

      <div className={`toast ${toast ? "show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
