'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Brain, Shield, User as UserIcon, Lock, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import styles from './page.module.css';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!username || !password) {
            setError('Please enter both username and password.');
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (res.ok) {
                // Force a hard navigation to apply middleware protection immediately
                window.location.href = '/dashboard';
            } else {
                const data = await res.json();
                setError(data.error || 'Invalid username or password');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.left}>
                <div className={styles.ecgBg} />
                {/* Animated ECG Line */}
                <svg className={styles.ecgLine} viewBox="0 0 900 120" preserveAspectRatio="none" fill="none">
                    <path
                        className={styles.ecgPath}
                        d="M0,60 L80,60 L100,30 L120,90 L140,60 L260,60 L280,10 L300,110 L320,60 L460,60 L480,45 L500,75 L520,60 L680,60 L700,20 L720,100 L740,60 L900,60"
                        stroke="#3b82f6"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                <div className={styles.leftContent}>
                    <div className={styles.logo}>
                        <div className={styles.logoIcon}>
                            <Brain size={22} />
                            <Shield size={11} className={styles.shieldSm} />
                        </div>
                        <span className={styles.logoText}>NeuroGuard</span>
                    </div>
                    <h2 className={styles.leftTitle}>
                        Monitor Your Health<br />
                        <span className="text-gradient">In Real Time</span>
                    </h2>
                    <p className={styles.leftSub}>
                        AI-powered burnout detection using ECG &amp; EMG biosignals with machine learning.
                    </p>
                    <div className={styles.leftStats}>
                        <div><span>9+</span><small>Bio Features</small></div>
                        <div><span>Real-time</span><small>Monitoring</small></div>
                        <div><span>ML</span><small>Predictions</small></div>
                    </div>
                </div>
            </div>
            <div className={styles.right}>
                <div className={styles.form}>
                    <h2>Welcome Back</h2>
                    <p className={styles.formSub}>Sign in to access your health dashboard</p>

                    {error && (
                        <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', padding: '10px 14px', borderRadius: '6px', fontSize: '14px', marginBottom: '16px', border: '1px solid #fee2e2' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className={styles.field}>
                            <label>Username</label>
                            <div className={styles.inputWrap}>
                                <UserIcon size={16} className={styles.inputIcon} />
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Enter your username"
                                    style={{ paddingLeft: 38 }}
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                        <div className={styles.field}>
                            <div className={styles.labelRow}>
                                <label>Password</label>
                            </div>
                            <div className={styles.inputWrap}>
                                <Lock size={16} className={styles.inputIcon} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="input"
                                    placeholder="••••••••"
                                    style={{ paddingLeft: 38, paddingRight: 38 }}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={isLoading}
                                />
                                <button
                                    className={styles.eyeBtn}
                                    onClick={() => setShowPassword(!showPassword)}
                                    type="button"
                                    disabled={isLoading}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary btn-lg"
                            style={{ width: '100%', marginTop: 8 }}
                            disabled={isLoading}
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <>Sign In <ArrowRight size={16} /></>}
                        </button>
                    </form>

                </div>
            </div>
        </div>
    );
}
