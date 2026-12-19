import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, BookOpen, CheckCircle2, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Layout({ children }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const [menu, setMenu] = useState(false);

    return (
        <div className="site-shell">
            <a href="#main-content" className="skip-link">Skip to content</a>
            <header className="site-header">
                <div className="site-width nav-inner">
                    <Link href="/" className="wordmark" aria-label="Artline home">
                        <span className="brand-mark"><span>A</span></span>
                        <span>artline<span className="brand-dot">.</span></span>
                    </Link>
                    <button type="button" className="mobile-menu" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
                        {menu ? <X size={24} /> : <Menu size={24} />}
                    </button>
                    <nav className={'nav-links ' + (menu ? 'is-open' : '')} aria-label="Main navigation">
                        <Link href="/" onClick={() => setMenu(false)}>Explore</Link>
                        {user ? <>
                            <Link href="/journal" className="nav-journal" onClick={() => setMenu(false)}><BookOpen size={17}/> My journal</Link>
                            <span className="nav-user">{user.name}</span>
                            <Link href="/logout" method="post" as="button" className="button button-outline button-small" onClick={() => setMenu(false)}><LogOut size={15}/> Sign out</Link>
                        </> : <>
                            <Link href="/login" onClick={() => setMenu(false)}>Sign in</Link>
                            <Link href="/register" className="button button-dark button-small" onClick={() => setMenu(false)}>Create account <ArrowUpRight size={15}/></Link>
                        </>}
                    </nav>
                </div>
            </header>
            {flash?.success && <div className="site-width flash" role="status"><CheckCircle2 size={18}/> {flash.success}</div>}
            <main id="main-content" className="main-content">{children}</main>
            <footer className="site-footer">
                <div className="site-width footer-inner">
                    <div><Link href="/" className="footer-brand">artline.</Link><p>IT 110 · A visual journey through time</p></div>
                    <div className="footer-source">
                        <p>Collection data and CC0 images: Cleveland Museum of Art.</p>
                        <a href="https://www.clevelandart.org/open-access" target="_blank" rel="noreferrer">Open Access <ArrowUpRight size={14}/></a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
