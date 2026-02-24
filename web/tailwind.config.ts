import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    corePlugins: {
        // Disable preflight so it doesn't break the existing global.css resets for the dashboard!
        preflight: false,
    },
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                "bg-main": "#0a0e1a",
                "card-bg": "#111827",
                "neuro-blue": "#3b82f6",
                "neuro-purple": "#a855f7",
                "neuro-green": "#22c55e",
                "neuro-yellow": "#eab308",
                "neuro-red": "#ef4444",
            },
            fontFamily: {
                "sans": ["Inter", "sans-serif"],
                "heading": ["Space Grotesk", "sans-serif"],
                "mono": ["JetBrains Mono", "monospace"]
            },
        },
    },
    plugins: [],
}
export default config
