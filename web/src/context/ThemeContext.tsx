'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// The 5 accent colors from the Profile page color picker
export const ACCENT_COLORS = [
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'Green', value: '#22c55e' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
];

interface ThemeContextType {
    theme: 'dark' | 'light';
    accent: string;
    setTheme: (t: 'dark' | 'light') => void;
    setAccent: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: 'dark',
    accent: '#3b82f6',
    setTheme: () => { },
    setAccent: () => { },
});

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
    const [accent, setAccentState] = useState('#3b82f6');

    // Initialize from localStorage on mount
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' | null;
        const savedAccent = localStorage.getItem('accent');
        if (savedTheme) applyTheme(savedTheme);
        if (savedAccent) applyAccent(savedAccent);
    }, []);

    const applyTheme = (t: 'dark' | 'light') => {
        document.documentElement.setAttribute('data-theme', t);
        localStorage.setItem('theme', t);
        setThemeState(t);
    };

    const applyAccent = (color: string) => {
        // Dynamically update CSS variables based on picked accent color
        const root = document.documentElement;

        // Compute lighter/darker versions for glow, bg variants
        root.style.setProperty('--accent-blue', color);

        // Recompute gradient from accent → purple shift
        root.style.setProperty('--gradient-primary', `linear-gradient(135deg, ${color}, #a855f7)`);
        root.style.setProperty('--glow-blue', `0 0 20px ${color}55`);
        root.style.setProperty('--glass-border-glow', `${color}40`);
        root.style.setProperty('--shadow-glow-blue', `0 0 20px ${color}50`);

        localStorage.setItem('accent', color);
        setAccentState(color);
    };

    return (
        <ThemeContext.Provider value={{
            theme,
            accent,
            setTheme: applyTheme,
            setAccent: applyAccent,
        }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);
