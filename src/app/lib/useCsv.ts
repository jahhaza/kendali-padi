import { useEffect, useRef, useState } from "react";
import Papa from "papaparse";

export type CsvStatus = "loading" | "ready" | "error";

interface UseCsvResult<T> {
  data: T[];
  status: CsvStatus;
  error: string | null;
  lastUpdated: Date | null;
}

/**
 * Loads a CSV file from /public/data/<name> and keeps it up to date.
 * The file is re-fetched every `intervalMs` (default 15s). Because the
 * request is cache-busted and compared by raw text, replacing the CSV
 * file on disk is picked up automatically without a page reload.
 */
export function useCsv<T = Record<string, string>>(
  filename: string,
  intervalMs = 15000
): UseCsvResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [status, setStatus] = useState<CsvStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const lastRaw = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function load() {
      try {
        const res = await fetch(`/data/${filename}?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Gagal memuat ${filename} (${res.status})`);
        const raw = await res.text();
        if (cancelled) return;

        if (raw !== lastRaw.current) {
          lastRaw.current = raw;
          const parsed = Papa.parse<T>(raw, {
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
          });
          setData(parsed.data);
          setLastUpdated(new Date());
        }
        setStatus("ready");
        setError(null);
      } catch (e: any) {
        if (!cancelled) {
          setStatus((prev) => (prev === "ready" ? "ready" : "error"));
          setError(e?.message ?? "Gagal memuat data");
        }
      } finally {
        if (!cancelled) timer = setTimeout(load, intervalMs);
      }
    }

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filename, intervalMs]);

  return { data, status, error, lastUpdated };
}
