'use client';

import { useEffect, useState, type FormEvent } from 'react';

// Network and session state stay here; room components handle presentation.
export function useRoomSession(roomSlug: string) {
  const [started, setStarted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [flag, setFlag] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [success, setSuccess] = useState(false);
  const [labUrl, setLabUrl] = useState('');
  const [sessionFlag, setSessionFlag] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function initSession() {
      try {
        const response = await fetch('/api/session');
        if (!response.ok) throw new Error('Session unavailable');
        const data = await response.json();
        if (cancelled) return;
        if (data.started) {
          setStarted(true);
          setSolved(data.solved.includes(roomSlug));
        } else {
          // Buat sesi demo otomatis jika belum ada
          const postRes = await fetch('/api/session', { method: 'POST' });
          if (postRes.ok && !cancelled) {
            const postData = await postRes.json();
            setStarted(true);
            setSolved(postData.solved.includes(roomSlug));
          } else if (!cancelled) {
            setStarted(true);
          }
        }
      } catch {
        if (!cancelled) setStarted(true);
      }
    }
    initSession();
    return () => {
      cancelled = true;
    };
  }, [roomSlug]);

  useEffect(() => {
    let cancelled = false;
    if (!started) return;

    fetch('/api/lab', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: roomSlug }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          if (data.flag) setSessionFlag(data.flag);
          if (data.url) setLabUrl(data.url);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [roomSlug, started]);

  async function launch() {
    setBusy(true);
    setFeedback('');
    setSuccess(false);
    try {
      const session = await fetch('/api/session', { method: 'POST' });
      if (!session.ok) throw new Error('Sesi gagal dibuat. Coba lagi.');
      setStarted(true);
      const response = await fetch('/api/lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room: roomSlug }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.url) setLabUrl(data.url);
      if (data.flag) setSessionFlag(data.flag);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Lab gagal disiapkan.');
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!flag.trim()) return;
    setBusy(true);
    setFeedback('');
    setSuccess(false);
    try {
      // Pastikan sesi sudah aktif sebelum submit flag
      if (!started) {
        const sessionRes = await fetch('/api/session', { method: 'POST' });
        if (sessionRes.ok) setStarted(true);
      }
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room: roomSlug, flag: flag.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setSolved(true);
      setSuccess(true);
      setFeedback(data.message);
      setFlag('');
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : 'Pengiriman gagal. Coba lagi.',
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    started,
    solved,
    flag,
    setFlag,
    busy,
    feedback,
    success,
    labUrl,
    sessionFlag,
    launch,
    submit,
  };
}
