'use client';
import { useState } from 'react';
import { Bell, Search, X, AlertTriangle, Info, CheckCircle, Clock } from 'lucide-react';
import styles from './Header.module.css';

interface HeaderProps {
    breadcrumbs: { label: string; href?: string }[];
    liveStatus?: boolean;
}

const NOTIFICATIONS = [
    { id: 1, type: 'critical', title: 'High Burnout Risk Detected', msg: 'Score exceeded 70% threshold', time: '2m ago', read: false },
    { id: 2, type: 'warning', title: 'HRV Drop Alert', msg: 'HRV fell below 20ms baseline', time: '14m ago', read: false },
    { id: 3, type: 'info', title: 'Session Complete', msg: 'Your 45-minute session has ended', time: '1h ago', read: true },
    { id: 4, type: 'success', title: 'Device Connected', msg: 'Arduino Nano RP2040 is online', time: '2h ago', read: true },
];

const notifIcon = { critical: AlertTriangle, warning: AlertTriangle, info: Info, success: CheckCircle };
const notifColor = { critical: 'var(--accent-red)', warning: 'var(--accent-yellow)', info: 'var(--accent-blue)', success: 'var(--accent-green)' };

export default function Header({ breadcrumbs, liveStatus }: HeaderProps) {
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState(NOTIFICATIONS);
    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    const dismiss = (id: number) => setNotifications(ns => ns.filter(n => n.id !== id));

    return (
        <header className={styles.header}>
            <div className={styles.left}>
                <div className={styles.breadcrumbs}>
                    {breadcrumbs.map((b, i) => (
                        <span key={i}>
                            {i > 0 && <span className={styles.sep}>/</span>}
                            <span className={i === breadcrumbs.length - 1 ? styles.current : styles.crumb}>
                                {b.label}
                            </span>
                        </span>
                    ))}
                </div>
                {liveStatus && (
                    <span className={styles.liveBadge}>
                        <span className={styles.liveDot} />
                        Live
                    </span>
                )}
            </div>

            <div className={styles.right}>
                <div className={styles.searchWrap}>
                    <Search size={16} className={styles.searchIcon} />
                    <input className={styles.search} placeholder="Search..." />
                </div>

                {/* Notification Bell */}
                <div className={styles.notifWrap}>
                    <button
                        className={`${styles.iconBtn} ${notifOpen ? styles.iconBtnActive : ''}`}
                        aria-label="Notifications"
                        onClick={() => setNotifOpen(o => !o)}
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className={styles.notifBadge}>{unreadCount}</span>
                        )}
                    </button>

                    {notifOpen && (
                        <>
                            {/* Backdrop */}
                            <div className={styles.notifBackdrop} onClick={() => setNotifOpen(false)} />
                            {/* Panel */}
                            <div className={styles.notifPanel}>
                                <div className={styles.notifHeader}>
                                    <span className={styles.notifTitle}>Notifications</span>
                                    {unreadCount > 0 && (
                                        <button className={styles.markRead} onClick={markAllRead}>
                                            Mark all read
                                        </button>
                                    )}
                                </div>
                                <div className={styles.notifList}>
                                    {notifications.length === 0 && (
                                        <div className={styles.notifEmpty}>
                                            <CheckCircle size={28} style={{ color: 'var(--accent-green)', marginBottom: 8 }} />
                                            <p>All caught up!</p>
                                        </div>
                                    )}
                                    {notifications.map(n => {
                                        const Icon = notifIcon[n.type as keyof typeof notifIcon];
                                        return (
                                            <div key={n.id} className={`${styles.notifItem} ${!n.read ? styles.notifUnread : ''}`}>
                                                <div className={styles.notifIcon} style={{ color: notifColor[n.type as keyof typeof notifColor] }}>
                                                    <Icon size={16} />
                                                </div>
                                                <div className={styles.notifBody}>
                                                    <p className={styles.notifItemTitle}>{n.title}</p>
                                                    <p className={styles.notifMsg}>{n.msg}</p>
                                                    <span className={styles.notifTime}>
                                                        <Clock size={11} /> {n.time}
                                                    </span>
                                                </div>
                                                <button className={styles.notifDismiss} onClick={() => dismiss(n.id)} title="Dismiss">
                                                    <X size={13} />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className={styles.headerAvatar}>MR</div>
            </div>
        </header>
    );
}
