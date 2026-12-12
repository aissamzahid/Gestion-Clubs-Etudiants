import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                enset: {
                    50: '#eef4ff',
                    100: '#dae6ff',
                    200: '#bcd2ff',
                    300: '#8eb4ff',
                    400: '#598cff',
                    500: '#3366f5',
                    600: '#1f47ea',
                    700: '#1a35d7',
                    800: '#1c2faf',
                    900: '#1e2d8a',
                    950: '#0f1a4d',
                },
                statut: {
                    valide: '#16a34a',
                    attente: '#f59e0b',
                    refuse: '#dc2626',
                    info: '#0284c7',
                    neutre: '#64748b',
                },
            },
        },
    },

    plugins: [forms],
};