import { Link } from '@inertiajs/react';
import { ArrowUpRight, Bookmark, Check, Plus } from 'lucide-react';
import ArtImage from './ArtImage';

export default function ArtworkCard({ artwork, isSaved, user, onSave, eager = false, disabled = false }) {
    return (
        <article className="art-card">
            <ArtImage artwork={artwork} eager={eager}/>
            <div className="art-card-content">
                <div className="art-card-date">{artwork.date}</div>
                <h3>{artwork.title}</h3>
                <p className="art-artist">{artwork.artist}</p>
                <p className="art-medium">{artwork.medium}</p>
                <div className="art-card-actions">
                    <a href={artwork.url} target="_blank" rel="noreferrer" className="text-link" aria-label={'Museum record: ' + artwork.title}>Museum record <ArrowUpRight size={14}/></a>
                    {!disabled && (isSaved ? <Link href="/journal" className="save-button is-saved" aria-label={'Already saved: ' + artwork.title}><Check size={16}/> Saved</Link> :
                        user ? <button type="button" className="save-button" onClick={() => onSave(artwork)} aria-label={'Add to journal: ' + artwork.title}><Plus size={16}/> Journal</button> :
                            <Link href="/login" className="save-button" aria-label={'Sign in to save: ' + artwork.title}><Bookmark size={15}/> Save</Link>)}
                </div>
            </div>
        </article>
    );
}
