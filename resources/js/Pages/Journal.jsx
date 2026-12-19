import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, LockKeyhole, PencilLine, Trash2 } from 'lucide-react';
import ArtImage from '../Components/ArtImage';
import Layout from '../Components/Layout';

function Entry({ entry, chapters }) {
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const form = useForm({ note: entry.note });
    function update(e) {
        e.preventDefault();
        form.patch('/journal/' + entry.id, { preserveScroll: true, onSuccess: () => setEditing(false) });
    }

    function destroy() {
        setDeleting(true);
        router.delete('/journal/' + entry.id, { preserveScroll: true, onFinish: () => setDeleting(false) });
    }

    return <article className="journal-card">
        <ArtImage artwork={{ title: entry.title, image: entry.image_url }}/>
        <div className="journal-content">
            <div className="art-card-date">{chapters[entry.chapter]?.title} · {entry.artwork_date}</div>
            <h3>{entry.title}</h3><p className="art-artist">{entry.artist}</p><p className="art-medium">{entry.medium}</p>
            <div className="snapshot-label">Saved snapshot · independent of live API</div>
            {editing ? <form onSubmit={update} className="edit-form">
                <label htmlFor={'note-' + entry.id}>Edit your note</label>
                <textarea id={'note-' + entry.id} required maxLength={1000} rows={4} value={form.data.note} onChange={e => form.setData('note', e.target.value)} autoFocus/>
                <div className="field-caption">{form.data.note.length}/1000</div>
                {form.errors.note && <p className="error-text" role="alert">{form.errors.note}</p>}
                <div className="journal-actions"><button type="button" className="button button-outline button-small" onClick={() => {form.setData('note', entry.note); form.clearErrors(); setEditing(false);}}>Cancel</button><button type="submit" className="button button-dark button-small" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save changes'}</button></div>
            </form> : <><div className="journal-note"><p className="note-label">Your observation</p><p>{entry.note}</p></div>
                {confirmDelete ? <div className="confirm-remove"><p>Remove this artwork and its note?</p><div className="journal-actions"><button className="button button-outline button-small" onClick={() => setConfirmDelete(false)}>Cancel</button><button className="button button-danger button-small" disabled={deleting} onClick={destroy}>{deleting ? 'Removing…' : 'Remove'}</button></div></div> : <div className="journal-actions"><button className="button button-outline button-small" onClick={() => setEditing(true)}><PencilLine size={15}/> Edit note</button><button className="button button-plain button-small danger-text" onClick={() => setConfirmDelete(true)}><Trash2 size={15}/> Remove</button></div>}
            </>}
            <a href={entry.source_url} className="text-link journal-source" target="_blank" rel="noreferrer">Museum record <ArrowUpRight size={14}/></a>
        </div>
    </article>;
}

export default function Journal({ entries, chapters }) {
    const user = usePage().props.auth.user;
    return <Layout>
        <Head title="My journal"/>
        <div className="site-width journal-page">
            <div className="journal-heading">
                <div><span className="section-eyebrow"><LockKeyhole size={15}/> PRIVATE TO YOUR ACCOUNT</span><h1>My art journal.</h1><p>{user.name}, this is your personal collection of observations. Saved records remain available even when the original museum data changes or goes offline.</p></div>
                <Link href="/" className="button button-dark">Explore more <ArrowRight size={18}/></Link>
            </div>
            <div className="works-heading"><h2>Saved artworks <span className="entry-count">{entries.total}</span></h2></div>
            {entries.data.length ? <div className="journal-grid">{entries.data.map(entry => <Entry entry={entry} chapters={chapters} key={entry.id}/>)}</div> :
                <div className="empty-state journal-empty"><BookOpen size={42} strokeWidth={1.2}/><h3>Your collection begins here.</h3><p>Browse an artwork in the gallery and select Journal to write your first note.</p><Link href="/" className="button button-dark">Explore the gallery <ArrowRight size={17}/></Link></div>}
            {entries.last_page > 1 && <nav className="pagination" aria-label="Journal pages"><span>Page {entries.current_page} of {entries.last_page}</span><div className="pagination-buttons">{entries.prev_page_url && <Link href={entries.prev_page_url} className="button button-outline button-small"><ArrowLeft size={16}/> Previous</Link>}{entries.next_page_url && <Link href={entries.next_page_url} className="button button-dark button-small">Next <ArrowRight size={16}/></Link>}</div></nav>}
        </div>
    </Layout>;
}
