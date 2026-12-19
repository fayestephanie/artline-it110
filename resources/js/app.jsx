import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

createInertiaApp({
    title: (title) => title ? title + ' · Artline' : 'Artline',
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/*.jsx', { eager: true });
        return pages[`./Pages/${name}.jsx`].default;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: { color: '#a14b36', showSpinner: true },
});
