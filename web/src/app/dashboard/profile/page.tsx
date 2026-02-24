'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/layout/Header';
import { getUserProfile } from '@/lib/mockData';
import { UserProfile } from '@/types';
import { Edit3, Download, Trash2, Lock, Smartphone, Monitor, Moon, Sun, Check, Save } from 'lucide-react';
import { useTheme, ACCENT_COLORS } from '@/context/ThemeContext';
import styles from './page.module.css';

export default function ProfilePage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [saved, setSaved] = useState(false);
    const [editing, setEditing] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const { theme, accent, setTheme, setAccent } = useTheme();

    useEffect(() => {
        setProfile(getUserProfile());
    }, []);

    if (!profile) return <div className={styles.content}>Loading profile...</div>;

    const handleSaveBaseline = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleDeleteData = () => {
        if (!deleteConfirm) {
            setDeleteConfirm(true);
            setTimeout(() => setDeleteConfirm(false), 4000);
        } else {
            setDeleteConfirm(false);
            alert('All local session data has been cleared.');
        }
    };

    const handleExport = () => {
        const data = { profile, exportedAt: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `neuroguard-export-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleChangePassword = () => {
        const newPwd = prompt('Enter new password (min 6 chars):');
        if (newPwd && newPwd.length >= 6) {
            alert('Password updated successfully!');
        } else if (newPwd !== null) {
            alert('Password must be at least 6 characters.');
        }
    };

    return (
        <>
            <Header breadcrumbs={[{ label: 'Dashboard' }, { label: 'Profile & Settings' }]} />
            <div className={styles.content}>
                {/* Profile Card */}
                <div className={styles.profileCard}>
                    <div className={styles.profileTop}>
                        <div className={styles.avatar} style={{ boxShadow: `0 0 0 3px ${accent}55` }}>
                            {profile.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className={styles.profileInfo}>
                            {editing ? (
                                <input className="input" defaultValue={profile.name} style={{ marginBottom: 4, fontWeight: 600 }} />
                            ) : (
                                <h3>{profile.name}</h3>
                            )}
                            <p className="text-secondary">{profile.email}</p>
                            <p className="text-muted" style={{ fontSize: '0.8rem' }}>
                                {profile.occupation} • Member since {profile.memberSince.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </p>
                        </div>
                        <button
                            className={`btn ${editing ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => setEditing(!editing)}
                        >
                            {editing ? <><Save size={14} /> Save</> : <><Edit3 size={14} /> Edit Profile</>}
                        </button>
                    </div>
                    <div className={styles.profileStats}>
                        <div>
                            <span className="mono" style={{ color: accent }}>{profile.totalSessions}</span>
                            <small>Total Sessions</small>
                        </div>
                        <div>
                            <span className="mono" style={{ color: accent }}>{profile.avgScore}%</span>
                            <small>Avg Score</small>
                        </div>
                        <div>
                            <span className="mono" style={{ color: accent }}>{profile.streak}</span>
                            <small>Day Streak</small>
                        </div>
                    </div>
                </div>

                {/* Health Baseline */}
                <div className={styles.card}>
                    <div className={styles.cardHeader}>
                        <h4>Health Baseline</h4>
                        <span className="badge badge-blue">Used by ML model for personalized predictions</span>
                    </div>
                    <div className={styles.baselineGrid}>
                        <div className={styles.field}><label>Age</label><input className="input" defaultValue={profile.age} type="number" /></div>
                        <div className={styles.field}><label>Gender</label>
                            <select className="input">
                                <option>Male</option><option>Female</option><option>Other</option>
                            </select>
                        </div>
                        <div className={styles.field}><label>Resting HR (BPM)</label><input className="input" defaultValue={profile.restingHR} type="number" /></div>
                        <div className={styles.field}><label>Avg Sleep (hours)</label><input className="input" defaultValue={profile.avgSleep} type="number" step="0.5" /></div>
                    </div>
                    <div className={styles.sliderField}>
                        <label>Stress Self-Assessment: <strong className="mono">{profile.stressBaseline}/10</strong></label>
                        <input type="range" min="1" max="10" defaultValue={profile.stressBaseline} className={styles.slider} />
                    </div>
                    <button
                        className={`btn btn-primary`}
                        style={{ marginTop: 'var(--space-4)' }}
                        onClick={handleSaveBaseline}
                    >
                        {saved ? <><Check size={14} /> Saved!</> : 'Update Baseline'}
                    </button>
                </div>

                <div className="grid-2">
                    {/* Appearance */}
                    <div className={styles.card}>
                        <h4>Appearance</h4>
                        {/* Dark / Light Toggle */}
                        <div className={styles.themeToggle}>
                            <button
                                className={`${styles.themeBtn} ${theme === 'dark' ? styles.themeActive : ''}`}
                                onClick={() => setTheme('dark')}
                                style={theme === 'dark' ? { background: accent } : {}}
                            >
                                <Moon size={16} /> Dark
                            </button>
                            <button
                                className={`${styles.themeBtn} ${theme === 'light' ? styles.themeActive : ''}`}
                                onClick={() => setTheme('light')}
                                style={theme === 'light' ? { background: accent } : {}}
                            >
                                <Sun size={16} /> Light
                            </button>
                        </div>
                        {/* Accent Color Picker */}
                        <div className={styles.colorPicker}>
                            <label>Accent Color</label>
                            <div className={styles.colors}>
                                {ACCENT_COLORS.map(c => (
                                    <button
                                        key={c.value}
                                        className={styles.colorDot}
                                        title={c.name}
                                        onClick={() => setAccent(c.value)}
                                        style={{
                                            background: c.value,
                                            boxShadow: accent === c.value
                                                ? `0 0 0 3px ${c.value}60, 0 0 12px ${c.value}60`
                                                : 'none',
                                            transform: accent === c.value ? 'scale(1.25)' : 'scale(1)',
                                        }}
                                    >
                                        {accent === c.value && <Check size={13} color="white" strokeWidth={3} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Notifications */}
                    <div className={styles.card}>
                        <h4>Notifications</h4>
                        {[
                            { label: 'Email Alerts', on: true },
                            { label: 'Daily Summary Email', on: true },
                            { label: 'Push Notifications', on: false },
                            { label: 'Sound Alerts', on: false },
                        ].map((n, i) => (
                            <div key={i} className={styles.toggleRow}>
                                <span>{n.label}</span>
                                <label className={styles.switch}>
                                    <input type="checkbox" defaultChecked={n.on} />
                                    <span className={styles.switchSlider} />
                                </label>
                            </div>
                        ))}
                        <div className={styles.quietHours}>
                            <span className="text-secondary" style={{ fontSize: '0.8rem' }}>Quiet Hours: 11 PM – 7 AM</span>
                        </div>
                    </div>
                </div>

                {/* Data Management */}
                <div className={styles.card}>
                    <h4>Data Management</h4>
                    <div className={styles.dataRow}>
                        <div>
                            <p className="text-secondary" style={{ fontSize: '0.85rem' }}>Storage Used</p>
                            <div className={styles.storageBar}>
                                <div className={styles.storageFill} style={{ width: '48%', background: accent }} />
                            </div>
                            <span className="text-muted" style={{ fontSize: '0.75rem' }}>2.4 GB of 5 GB used</span>
                        </div>
                        <div className={styles.dataActions}>
                            <button className="btn btn-outline" onClick={handleExport}>
                                <Download size={14} /> Export All Data
                            </button>
                            <select className="input" style={{ width: 100 }}>
                                <option>JSON</option>
                                <option>CSV</option>
                            </select>
                        </div>
                    </div>
                    <button
                        className="btn btn-danger"
                        style={{ marginTop: 'var(--space-4)' }}
                        onClick={handleDeleteData}
                    >
                        <Trash2 size={14} />
                        {deleteConfirm ? '⚠ Click again to confirm deletion' : 'Delete All Data'}
                    </button>
                </div>

                {/* Security */}
                <div className={styles.card}>
                    <h4>Security</h4>
                    <button className="btn btn-outline" style={{ marginBottom: 'var(--space-4)' }} onClick={handleChangePassword}>
                        <Lock size={14} /> Change Password
                    </button>
                    <div className={styles.toggleRow} style={{ marginBottom: 'var(--space-4)' }}>
                        <span>Two-Factor Authentication</span>
                        <label className={styles.switch}>
                            <input type="checkbox" />
                            <span className={styles.switchSlider} />
                        </label>
                    </div>
                    <h5 style={{ fontSize: '0.8rem', marginBottom: 'var(--space-3)' }}>Active Sessions</h5>
                    {[
                        { device: 'Windows • Chrome', current: true, icon: Monitor },
                        { device: 'iPhone • Safari', current: false, icon: Smartphone },
                    ].map((s, i) => (
                        <div key={i} className={styles.sessionRow}>
                            <s.icon size={16} />
                            <span>{s.device}</span>
                            {s.current
                                ? <span className="badge badge-green">Current</span>
                                : <button className="btn btn-outline btn-sm" onClick={() => alert(`Session "${s.device}" disconnected.`)}>Disconnect</button>
                            }
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
