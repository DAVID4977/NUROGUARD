'use client';
import { useState } from 'react';
import Header from '@/components/layout/Header';
import { useSession } from '@/context/SessionContext';
import { Eye, EyeOff, Download, Trash2, FileText } from 'lucide-react';
import styles from './page.module.css';

export default function HistoryPage() {
    const { sessions, deleteSession, getSessionText } = useSession();
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const downloadTxt = (id: string) => {
        const text = getSessionText(id);
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `neuroguard_session_${id}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const formatDuration = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return m > 0 ? `${m}m ${s}s` : `${s}s`;
    };

    return (
        <>
            <Header breadcrumbs={[{ label: 'Dashboard' }, { label: 'History & Trends' }]} />
            <div className={styles.content}>
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Session History</h2>
                        <p className="text-secondary">{sessions.length} session{sessions.length !== 1 ? 's' : ''} recorded</p>
                    </div>
                </div>

                {sessions.length === 0 ? (
                    <div className={styles.chartCard} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 16 }}>
                        <div style={{ padding: 24, background: 'var(--bg-elevated)', borderRadius: '50%' }}>
                            <span style={{ fontSize: 32 }}>📊</span>
                        </div>
                        <h3>No History Recorded</h3>
                        <p className="text-secondary text-center" style={{ maxWidth: 400 }}>
                            Connect your NeuroGuard device, run a monitoring session, and click &quot;Save Session&quot; on the Dashboard.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        {sessions.map(s => {
                            const dt = new Date(s.date);
                            const expanded = expandedId === s.id;
                            return (
                                <div key={s.id} className={styles.chartCard}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <FileText size={18} style={{ color: 'var(--accent-blue)' }} />
                                            </div>
                                            <div>
                                                <strong style={{ fontSize: '0.9rem' }}>{dt.toLocaleDateString()} — {dt.toLocaleTimeString()}</strong>
                                                <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                                                    <span>Duration: {formatDuration(s.durationSec)}</span>
                                                    <span>Avg HR: {s.avgHR} BPM</span>
                                                    <span>Avg EMG: {s.avgEMG} µV</span>
                                                    <span>Samples: {s.ecgSamples.length}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className="btn btn-sm btn-ghost" onClick={() => setExpandedId(expanded ? null : s.id)} title={expanded ? 'Hide' : 'View'}>
                                                {expanded ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                            <button className="btn btn-sm btn-outline" onClick={() => downloadTxt(s.id)} title="Download TXT">
                                                <Download size={16} />
                                            </button>
                                            <button className="btn btn-sm btn-ghost" style={{ color: 'var(--accent-red)' }} onClick={() => deleteSession(s.id)} title="Delete">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {expanded && (
                                        <pre style={{
                                            marginTop: 16,
                                            padding: 16,
                                            background: 'var(--bg-elevated)',
                                            borderRadius: 8,
                                            fontSize: '0.75rem',
                                            lineHeight: 1.6,
                                            overflowX: 'auto',
                                            maxHeight: 300,
                                            color: 'var(--text-secondary)',
                                            whiteSpace: 'pre-wrap',
                                            wordBreak: 'break-all',
                                        }}>
                                            {getSessionText(s.id)}
                                        </pre>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
