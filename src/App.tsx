import { useCallback, useEffect, useState } from "react";

// All API calls use relative paths — Nginx proxies /api/* to the backend
// container on the private Docker network. No hardcoded backend URLs.

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: boolean;
}

interface InfoResponse {
  service: string;
  environment: string;
  message: string;
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

function StatusCard({ title, ok }: { title: string; ok: boolean | null }) {
  const dotClass = ok === null ? "grey" : ok ? "green" : "red";
  const label = ok === null ? "Checking…" : ok ? "Connected" : "Unavailable";

  return (
    <div className="card">
      <p className="card-title">{title}</p>
      <div className="status-row">
        <span className={`dot ${dotClass}`} aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="info-card">
      <p className="info-label">{label}</p>
      <p className="info-value">
        {value ?? <span className="loading">Loading…</span>}
      </p>
    </div>
  );
}

export default function App() {
  const [frontendOk] = useState(true); // the page loaded, so the frontend is up
  const [backendOk, setBackendOk] = useState<boolean | null>(null);
  const [info, setInfo] = useState<ApiState<InfoResponse>>({
    data: null,
    loading: true,
    error: false,
  });
  const [busy, setBusy] = useState(false);

  const fetchAll = useCallback(async () => {
    setBusy(true);
    setBackendOk(null);
    setInfo({ data: null, loading: true, error: false });

    try {
      // Check health first
      await fetchJson<{ status: string }>("/api/health");
      setBackendOk(true);

      // Fetch full info (includes message + environment)
      const data = await fetchJson<InfoResponse>("/api/info");
      setInfo({ data, loading: false, error: false });
    } catch {
      setBackendOk(false);
      setInfo({ data: null, loading: false, error: true });
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  return (
    <main className="container">
      <h1>Docker Full Stack Demo</h1>

      {/* Connection status */}
      <div className="card-grid">
        <StatusCard title="Frontend" ok={frontendOk} />
        <StatusCard title="Backend" ok={backendOk} />
      </div>

      {/* Data from backend */}
      {info.error ? (
        <div className="info-card">
          <p className="error-text">Backend unavailable</p>
        </div>
      ) : (
        <>
          <InfoRow
            label="Message from backend"
            value={info.data?.message ?? null}
          />
          <InfoRow
            label="Environment"
            value={info.data?.environment ?? null}
          />
          <InfoRow
            label="Service"
            value={info.data?.service ?? null}
          />
        </>
      )}

      <button
        className="refresh-btn"
        onClick={() => void fetchAll()}
        disabled={busy}
        aria-label="Refresh backend data"
      >
        {busy ? "Refreshing…" : "Refresh"}
      </button>
    </main>
  );
}
