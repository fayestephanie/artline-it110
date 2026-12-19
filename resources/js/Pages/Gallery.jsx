import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CircleDot, Cloud, Info, Layers } from 'lucide-react';
import Layout from '../Components/Layout';
import ArtworkCard from '../Components/ArtworkCard';
import SaveDialog from '../Components/SaveDialog';

const SOURCE_LABELS = {
    live: ['Live museum data', 'Freshly retrieved from the museum API.'],
    cache: ['Cached museum data', 'A recent response is reused for up to one hour.'],
    stale: ['Saved cache', 'The museum is unreachable; showing the last available response. Some images may need internet access.'],
    offline: ['Offline collection', 'The museum is unavailable. Showing six bundled CC0 works from this chapter.'],
    'offline-forced': ['Offline rehearsal', 'Showing bundled museum data and images without calling the API.'],
};

export default function Gallery({ chapters, chapterKey, gallery, savedIds, mode }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [selected, setSelected] = useState(null);
    const chapter = chapters[chapterKey];
    const keys = Object.keys(chapters);
    const idx = keys.indexOf(chapterKey);
    const [label, detail] = SOURCE_LABELS[gallery.source] || SOURCE_LABELS.offline;
    const benchmark = mode === 'baseline';
    const pageUrl = (p) => '/gallery/' + chapterKey + '?page=' + p;
    const showHero = chapterKey === 'tradition' && gallery.page === 1;

    return (
        <Layout>
            <Head title="Explore the collection"/>
            <div className="site-width">
                {showHero && (
                    <section className="hero">
                        <div className="hero-copy">
                            <span className="section-eyebrow"><span className="small-line"/> THE OPEN GALLERY</span>
                            <h1>Art across<br/><em>the ages.</em></h1>
                            <p>Explore five centuries of painting through the Cleveland Museum of Art's open collection. See how different artists interpreted their worlds, then capture your own observations.</p>
                            <a href="#chapters" className="button button-dark">Begin the journey <ArrowDownRight size={19}/></a>
                        </div>
                        <figure className="hero-art">
                            <div className="hero-frame">
                                <img src="/artworks/115405.jpg" alt="The Pigeon Tower at Bellevue by Paul Cézanne" width="750" height="540" fetchPriority="high"/>
                            </div>
                            <figcaption><span>The Pigeon Tower at Bellevue, 1890</span><span>Paul Cézanne · CMA</span></figcaption>
                        </figure>
                    </section>
                )}
                <section id="chapters" className="chapters" aria-label="Journey chapters">
                    <div className="chapter-intro">
                        <div><span className="section-eyebrow"><Layers size={14}/> THE JOURNEY</span><h2>Three chapters, one collection.</h2></div>
                        <p>Follow the time periods in order. Each chapter offers a new lens for looking at the museum's paintings.</p>
                    </div>
                    <nav className="chapter-nav" aria-label="Story chapters">
                        {keys.map(key => {
                            const item = chapters[key];
                            return <Link key={key} href={'/gallery/' + key} className={'chapter-tab ' + (key === chapterKey ? 'active' : '')} aria-current={key === chapterKey ? 'page' : undefined}>
                                <span className="chapter-number">{item.number}</span>
                                <span className="chapter-tab-copy"><strong>{item.title}</strong><span>{item.period}</span></span>
                                <ArrowUpRight size={17}/>
                            </Link>;
                        })}
                    </nav>
                </section>
                <section className="chapter-section" aria-labelledby="chapter-heading">
                    <div className="chapter-panel">
                        <div className="chapter-story">
                            <span className="section-eyebrow">CHAPTER {chapter.number} <span className="eyebrow-separator"/> {chapter.period}</span>
                            <h2 id="chapter-heading">{chapter.headline}</h2>
                            <p>{chapter.description}</p>
                        </div>
                        <aside className="looking-prompt"><CircleDot size={22}/><h3>Pause & observe</h3><p>{chapter.prompt}</p></aside>
                    </div>
                    <div className="works-heading">
                        <div><h2>Explore the artworks</h2><p>{gallery.total.toLocaleString()} {gallery.source.startsWith('offline') ? 'bundled' : 'matching'} works · ordered by the museum's sortable creation date</p></div>
                        <div className={'source-status ' + (['live', 'cache'].includes(gallery.source) ? 'source-online' : 'source-fallback')} data-source={gallery.source}>
                            <Cloud size={15}/><span>{label}</span>
                        </div>
                    </div>
                    <p className="source-detail"><Info size={14}/> {detail} Dates shown are the museum's own estimates; approximate labels may cross chapter boundaries.</p>
                    {gallery.artworks.length ? (
                        <div className="art-grid">
                            {gallery.artworks.map((work, i) => <ArtworkCard key={work.id} artwork={work} isSaved={savedIds.includes(work.id)} user={user} onSave={setSelected} eager={benchmark || i === 0} disabled={benchmark}/>)}
                        </div>
                    ) : <div className="empty-state">
                        <h3>No works on this page.</h3><p>{gallery.source.startsWith('offline') ? 'Only the first page of this chapter is bundled for offline use.' : 'Try the first page of the chapter.'}</p><Link href={'/gallery/' + chapterKey} className="button button-dark">Return to first page</Link>
                    </div>}
                    {!benchmark && <nav className="pagination" aria-label="Artwork pages">
                        <div className="pagination-label">Page {gallery.page}{gallery.total > 0 && !gallery.source.startsWith('offline') ? ' of ' + Math.ceil(gallery.total / gallery.perPage) : ''}</div>
                        <div className="pagination-buttons">
                            {gallery.page > 1 ? <Link href={pageUrl(gallery.page - 1)} className="button button-outline button-small"><ArrowLeft size={16}/> Previous</Link> : <button disabled className="button button-outline button-small"><ArrowLeft size={16}/> Previous</button>}
                            {gallery.hasNext ? <Link href={pageUrl(gallery.page + 1)} className="button button-dark button-small">Next <ArrowRight size={16}/></Link> : <button className="button button-outline button-small" disabled>Next <ArrowRight size={16}/></button>}
                        </div>
                    </nav>}
                </section>
                <section className="transition-panel">
                    <div><span className="section-eyebrow">{idx === keys.length - 1 ? 'YOUR NEXT STEP' : 'CONTINUE THE JOURNEY'}</span><h2>{idx === keys.length - 1 ? 'Keep a record of what you see.' : chapters[keys[idx + 1]].title}</h2><p>{chapter.transition}</p></div>
                    <Link href={idx === keys.length - 1 ? (user ? '/journal' : '/register') : '/gallery/' + keys[idx + 1]} className="button button-light">
                        {idx === keys.length - 1 ? <><BookOpen size={18}/> {user ? 'Open my journal' : 'Create a journal'}</> : <>Next chapter <ArrowRight size={18}/></>}
                    </Link>
                </section>
            </div>
            {selected && <SaveDialog key={selected.id} artwork={selected} chapter={chapterKey} page={gallery.page} onClose={() => setSelected(null)}/>}
        </Layout>
    );
}
