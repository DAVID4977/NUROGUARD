'use client';
import { useState, useRef, useEffect } from 'react';
import Header from '@/components/layout/Header';
import { useDevice } from '@/context/DeviceContext';
import { useSession } from '@/context/SessionContext';
import { Wifi, WifiOff, RefreshCw, Send, Bot, User, Loader2 } from 'lucide-react';
import styles from './page.module.css';

interface ChatMsg {
    role: 'user' | 'assistant';
    content: string;
}

export default function DevicePage() {
    const { isConnected, connect, disconnect } = useDevice();
    const { getAllSessionsText, getAllReportsText } = useSession();
    const [logs, setLogs] = useState<string[]>([]);
    const [messages, setMessages] = useState<ChatMsg[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const addLog = (msg: string) => setLogs(p => [msg, ...p].slice(0, 10));

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleConnect = async () => {
        addLog('Requesting serial port...');
        const success = await connect();
        if (success) addLog('Device connected successfully');
        else addLog('Connection failed or cancelled');
    };

    const handleDisconnect = async () => {
        await disconnect();
        addLog('Device disconnected');
    };

    const handleSend = async () => {
        const text = input.trim();
        if (!text || loading) return;
        setInput('');
        const userMsg: ChatMsg = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);

        try {
            const sessionsText = getAllSessionsText();
            const reportsText = getAllReportsText();
            const context = `=== Session History ===\n${sessionsText}\n\n=== Generated Reports ===\n${reportsText}`;
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, context }),
            });
            const data = await res.json();
            if (res.ok) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.error}` }]);
            }
        } catch (err: any) {
            setMessages(prev => [...prev, { role: 'assistant', content: `Connection error: ${err.message}` }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Header breadcrumbs={[{ label: 'Dashboard' }, { label: 'Device & Assistant' }]} />
            <div className={styles.content}>
                {/* Connection Status */}
                <div className={styles.statusCard}>
                    <div className={styles.statusLeft}>
                        <div className={`${styles.statusCircle} ${isConnected ? styles.connected : ''}`}>
                            {isConnected ? <Wifi size={32} /> : <WifiOff size={32} />}
                        </div>
                        <div>
                            <h3>{isConnected ? 'Hardware Connected' : 'Device Disconnected'}</h3>
                            <p className="text-secondary">
                                {isConnected ? 'Connected via Web Serial API' : 'No active serial connection detected'}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {!isConnected ? (
                            <button className="btn btn-primary" onClick={handleConnect}>
                                <RefreshCw size={18} /> Connect Arduino
                            </button>
                        ) : (
                            <button className="btn btn-danger" onClick={handleDisconnect}>
                                Disconnect
                            </button>
                        )}
                    </div>
                </div>

                {/* AI Chatbot */}
                <div className={styles.chatCard}>
                    <div className={styles.chatHeader}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className={styles.chatBotIcon}><Bot size={20} /></div>
                            <div>
                                <h4 style={{ margin: 0 }}>NeuroGuard AI Assistant</h4>
                                <span className="text-secondary" style={{ fontSize: '0.75rem' }}>Powered by Qwen 3 — analyzes your biometric history</span>
                            </div>
                        </div>
                        <span className={`badge ${loading ? 'badge-yellow' : 'badge-green'}`} style={{ fontSize: '0.7rem' }}>
                            {loading ? 'Thinking…' : 'Online'}
                        </span>
                    </div>

                    <div className={styles.chatMessages}>
                        {messages.length === 0 && (
                            <div className={styles.chatEmpty}>
                                <Bot size={32} style={{ opacity: 0.3 }} />
                                <p>Ask about your biometric data, stress levels, or session insights.</p>
                            </div>
                        )}
                        {messages.map((msg, i) => (
                            <div key={i} className={`${styles.chatBubbleRow} ${msg.role === 'user' ? styles.chatUser : styles.chatBot}`}>
                                <div className={styles.chatAvatar}>
                                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                </div>
                                <div className={styles.chatBubble}>
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className={`${styles.chatBubbleRow} ${styles.chatBot}`}>
                                <div className={styles.chatAvatar}><Bot size={14} /></div>
                                <div className={styles.chatBubble}>
                                    <Loader2 size={16} className="spin" />
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div className={styles.chatInputRow}>
                        <input
                            type="text"
                            className={styles.chatInput}
                            placeholder="Ask about your ECG, EMG data, or stress levels..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            disabled={loading}
                        />
                        <button className={styles.chatSendBtn} onClick={handleSend} disabled={loading || !input.trim()}>
                            <Send size={18} />
                        </button>
                    </div>
                </div>

                {/* Connection Log */}
                <div className={styles.logCard}>
                    <h4>Device Activity Log</h4>
                    {logs.length === 0 ? (
                        <p className="text-muted text-center py-4">No events yet</p>
                    ) : (
                        logs.map((log, i) => (
                            <div key={i} className={styles.logRow}>
                                <div className={styles.logDot} style={{ background: i === 0 ? 'var(--accent-green)' : 'var(--text-muted)' }} />
                                <span>{log}</span>
                                <span className={styles.logTime}>{new Date().toLocaleTimeString()}</span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    );
}
