'use client';
import { useState } from 'react';
import Header from '@/components/layout/Header';
import { useSession } from '@/context/SessionContext';
import { Brain, Download, Loader2, FileText, Trash2 } from 'lucide-react';
import styles from './page.module.css';

export default function ReportsPage() {
    const { reports, deleteReport, generatingReport, getAllSessionsText, sessions } = useSession();

    const downloadReport = (r: { id: string; text: string }) => {
        const blob = new Blob([r.text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `neuroguard_report_${r.id}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Header breadcrumbs={[{ label: 'Dashboard' }, { label: 'Reports & Assessments' }]} />
            <div className={styles.content}>
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Health Reports</h2>
                        <p className="text-secondary">
                            {generatingReport
                                ? 'AI is analyzing your latest session…'
                                : `${reports.length} report${reports.length !== 1 ? 's' : ''} generated automatically`}
                        </p>
                    </div>
                    {generatingReport && (
                        <span className="badge badge-blue" style={{ fontSize: '0.8rem' }}>
                            <Loader2 size={14} className="spin" /> Generating…
                        </span>
                    )}
                </div>

                {reports.length === 0 && !generatingReport ? (
                    <div className={styles.reportCard} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 16, border: '1px dashed var(--border)' }}>
                        <div style={{ padding: 24, background: 'var(--bg-primary)', borderRadius: '50%' }}>
                            <span style={{ fontSize: 32 }}>📋</span>
                        </div>
                        <h3>No Reports Generated</h3>
                        <p className="text-secondary text-center" style={{ maxWidth: 400 }}>
                            Reports are generated automatically when you stop a scanning session on the Dashboard, ECG, or EMG pages.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                        {generatingReport && (
                            <div style={{
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--accent-blue)',
                                borderRadius: 12,
                                padding: 20,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                            }}>
                                <Loader2 size={20} className="spin" style={{ color: 'var(--accent-blue)' }} />
                                <div>
                                    <strong style={{ fontSize: '0.9rem' }}>Generating new report…</strong>
                                    <p className="text-secondary" style={{ fontSize: '0.8rem', margin: 0 }}>The AI is analyzing your latest session data via Ollama.</p>
                                </div>
                            </div>
                        )}

                        {reports.map(r => {
                            const dt = new Date(r.date);
                            return (
                                <div key={r.id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 12, padding: 20 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <FileText size={18} style={{ color: 'var(--accent-blue)' }} />
                                            <div>
                                                <strong style={{ fontSize: '0.9rem' }}>Report — {dt.toLocaleDateString()} {dt.toLocaleTimeString()}</strong>
                                                <p className="text-secondary" style={{ fontSize: '0.75rem', margin: 0 }}>Session: {r.sessionId}</p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className="btn btn-sm btn-outline" onClick={() => downloadReport(r)} title="Download TXT">
                                                <Download size={16} /> Download
                                            </button>
                                            <button className="btn btn-sm btn-ghost" style={{ color: 'var(--accent-red)' }} onClick={() => deleteReport(r.id)} title="Delete">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <pre style={{
                                        padding: 16,
                                        background: 'var(--bg-elevated)',
                                        borderRadius: 8,
                                        fontSize: '0.8rem',
                                        lineHeight: 1.7,
                                        color: 'var(--text-secondary)',
                                        whiteSpace: 'pre-wrap',
                                        wordBreak: 'break-word',
                                        maxHeight: 500,
                                        overflowY: 'auto',
                                    }}>
                                        {r.text}
                                    </pre>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
