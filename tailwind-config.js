// TailwindCSS Configuration - Suppress production warnings
window.process = { env: { NODE_ENV: 'production' } };

// Override console.warn to suppress Tailwind CDN warning
const originalWarn = console.warn;
console.warn = function(...args) {
    if (args[0] && args[0].includes('cdn.tailwindcss.com should not be used in production')) {
        return; // Suppress this specific warning
    }
    originalWarn.apply(console, args);
};

if (typeof tailwind !== 'undefined') {
    tailwind.config = {
        darkMode: 'class',
        theme: {
            extend: {
                fontFamily: {
                    'sans': ['Inter', 'sans-serif'],
                    'mono': ['Fira Code', 'monospace'],
                },
                colors: {
                    primary: '#4F46E5',
                    secondary: '#10B981',
                    dark: {
                        bg: '#0F0F23',
                        card: '#1E1E2F',
                        border: '#2D2D44'
                    }
                }
            }
        }
    };
}
