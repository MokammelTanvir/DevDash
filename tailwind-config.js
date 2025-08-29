// TailwindCSS Configuration - Suppress production warnings
window.process = { env: { NODE_ENV: 'production' } };

// Comprehensive console warning suppression for Tailwind CDN
const originalWarn = console.warn;
const originalError = console.error;
const originalLog = console.log;

// List of warning patterns to suppress
const suppressPatterns = [
    'cdn.tailwindcss.com should not be used in production',
    'should not be used in production',
    'tailwindcss.com/docs/installation',
    'PostCSS plugin',
    'Tailwind CLI'
];

// Override console methods to filter out Tailwind warnings
console.warn = function(...args) {
    const message = args.join(' ');
    if (suppressPatterns.some(pattern => message.includes(pattern))) {
        return; // Suppress these warnings
    }
    originalWarn.apply(console, args);
};

console.error = function(...args) {
    const message = args.join(' ');
    if (suppressPatterns.some(pattern => message.includes(pattern))) {
        return; // Suppress these errors
    }
    originalError.apply(console, args);
};

console.log = function(...args) {
    const message = args.join(' ');
    if (suppressPatterns.some(pattern => message.includes(pattern))) {
        return; // Suppress these logs
    }
    originalLog.apply(console, args);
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
