'use client';
import { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';

export interface SessionRecord {
    id: string;
    date: string;
    durationSec: number;
    avgHR: number;
    avgEMG: number;
    ecgSamples: number[];
    emgSamples: number[];
}

export interface SavedReport {
    id: string;
    sessionId: string;
    date: string;
    text: string;
}

interface SessionContextType {
    sessions: SessionRecord[];
    reports: SavedReport[];
    saveSessionAndGenerateReport: (data: {
        durationSec: number;
        avgHR: number;
        avgEMG: number;
        ecgSamples: number[];
        emgSamples: number[];
    }) => Promise<void>;
    deleteSession: (id: string) => void;
    deleteReport: (id: string) => void;
    getSessionText: (id: string) => string;
    getAllSessionsText: () => string;
    getAllReportsText: () => string;
    generatingReport: boolean;
}

const SESSIONS_KEY = 'neuroguard_sessions';
const REPORTS_KEY = 'neuroguard_reports';

function loadSessions(): SessionRecord[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = localStorage.getItem(SESSIONS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

function persistSessions(sessions: SessionRecord[]) {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

function loadReports(): SavedReport[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = localStorage.getItem(REPORTS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

function persistReports(reports: SavedReport[]) {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
}

function buildSessionText(s: SessionRecord): string {
    const dt = new Date(s.date);

    // Compute stats instead of sending raw arrays
    const ecgStats = computeStats(s.ecgSamples, 'ECG');
    const emgStats = computeStats(s.emgSamples, 'EMG');

    return [
        `=== NeuroGuard Session Report ===`,
        `Date      : ${dt.toLocaleDateString()} ${dt.toLocaleTimeString()}`,
        `Duration  : ${Math.floor(s.durationSec / 60)}m ${s.durationSec % 60}s`,
        `Avg HR    : ${s.avgHR} BPM`,
        `Avg EMG   : ${s.avgEMG} µV (RMS)`,
        ``,
        ecgStats,
        emgStats,
    ].join('\n');
}

function computeStats(samples: number[], label: string): string {
    if (samples.length === 0) return `--- ${label} Data ---\nNo samples recorded.`;
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    const min = Math.min(...samples);
    const max = Math.max(...samples);
    const variance = samples.reduce((sum, v) => sum + (v - mean) ** 2, 0) / samples.length;
    const stddev = Math.sqrt(variance);
    return [
        `--- ${label} Analysis (${samples.length} samples) ---`,
        `  Min: ${min.toFixed(1)} | Max: ${max.toFixed(1)} | Mean: ${mean.toFixed(1)}`,
        `  Std Dev: ${stddev.toFixed(1)} | Range: ${(max - min).toFixed(1)}`,
    ].join('\n');
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
    const [sessions, setSessions] = useState<SessionRecord[]>(loadSessions);
    const [reports, setReports] = useState<SavedReport[]>(loadReports);
    const [generatingReport, setGeneratingReport] = useState(false);
    const sessionsRef = useRef(sessions);
    sessionsRef.current = sessions;

    // Save session AND auto-generate an LLM report for it
    const saveSessionAndGenerateReport = useCallback(async (data: {
        durationSec: number;
        avgHR: number;
        avgEMG: number;
        ecgSamples: number[];
        emgSamples: number[];
    }) => {
        const record: SessionRecord = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            date: new Date().toISOString(),
            durationSec: data.durationSec,
            avgHR: Math.round(data.avgHR),
            avgEMG: Math.round(data.avgEMG),
            ecgSamples: data.ecgSamples.slice(-500),
            emgSamples: data.emgSamples.slice(-500),
        };

        // 1. Save session to localStorage
        setSessions(prev => {
            const next = [record, ...prev];
            persistSessions(next);
            return next;
        });

        // 2. Build text from this session and send to LLM
        const sessionText = buildSessionText(record);
        setGeneratingReport(true);

        try {
            const res = await fetch('/api/report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionText }),
            });
            const result = await res.json();
            if (res.ok && result.report) {
                const report: SavedReport = {
                    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
                    sessionId: record.id,
                    date: new Date().toISOString(),
                    text: result.report,
                };
                setReports(prev => {
                    const next = [report, ...prev];
                    persistReports(next);
                    return next;
                });
            } else {
                console.warn('Auto-report generation failed:', result.error);
            }
        } catch (err) {
            console.warn('Auto-report generation error:', err);
        } finally {
            setGeneratingReport(false);
        }
    }, []);

    const deleteSession = useCallback((id: string) => {
        setSessions(prev => {
            const next = prev.filter(s => s.id !== id);
            persistSessions(next);
            return next;
        });
    }, []);

    const deleteReport = useCallback((id: string) => {
        setReports(prev => {
            const next = prev.filter(r => r.id !== id);
            persistReports(next);
            return next;
        });
    }, []);

    const getSessionText = useCallback((id: string): string => {
        const s = sessionsRef.current.find(s => s.id === id);
        if (!s) return 'Session not found.';
        return buildSessionText(s);
    }, []);

    const getAllSessionsText = useCallback((): string => {
        const all = sessionsRef.current;
        if (all.length === 0) return 'No sessions recorded yet.';
        return all.map(s => {
            const dt = new Date(s.date);
            return [
                `Session ${s.id} — ${dt.toLocaleDateString()} ${dt.toLocaleTimeString()}`,
                `  Duration: ${Math.floor(s.durationSec / 60)}m ${s.durationSec % 60}s`,
                `  Avg HR: ${s.avgHR} BPM | Avg EMG: ${s.avgEMG} µV`,
                `  ECG samples: ${s.ecgSamples.length} | EMG samples: ${s.emgSamples.length}`,
            ].join('\n');
        }).join('\n\n');
    }, []);

    const getAllReportsText = useCallback((): string => {
        const all = reports;
        if (all.length === 0) return 'No reports generated yet.';
        return all.map(r => {
            const dt = new Date(r.date);
            return `--- Report ${r.id} (${dt.toLocaleDateString()} ${dt.toLocaleTimeString()}) ---\n${r.text}`;
        }).join('\n\n');
    }, [reports]);

    return (
        <SessionContext.Provider value={{
            sessions, reports,
            saveSessionAndGenerateReport, deleteSession, deleteReport,
            getSessionText, getAllSessionsText, getAllReportsText,
            generatingReport,
        }}>
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const ctx = useContext(SessionContext);
    if (!ctx) throw new Error('useSession must be used within SessionProvider');
    return ctx;
}
