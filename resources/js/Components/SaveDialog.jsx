import { useEffect, useRef } from 'react';
import { useForm } from '@inertiajs/react';
import { X, BookOpen } from 'lucide-react';

export default function SaveDialog({ artwork, chapter, page, onClose }) {
    const dialog = useRef(null);
    const form = useForm({ artwork_id: artwork.id, chapter, page, note: '' });

    useEffect(() => {
        const el = dialog.current;
        if (!el.open) el.showModal();
        return () => { if (el.open) el.close(); };
    }, []);

    function submit(e) {
        e.preventDefault();
        form.post('/journal', { preserveScroll: true, onSuccess: onClose });
    }

    return (
        <dialog ref={dialog} className="note-dialog" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
            <div className="dialog-body">
                <button type="button" className="icon-button close-dialog" aria-label="Close" onClick={onClose}><X size={23}/></button>
                <div className="section-eyebrow"><BookOpen size={15}/> Private journal</div>
                <h2>Add an observation</h2>
                <p className="dialog-artwork">{artwork.title} · {artwork.date}</p>
                <form onSubmit={submit}>
                    <label htmlFor="note">Your note</label>
                    <textarea id="note" autoFocus required maxLength={1000} rows={5} value={form.data.note} onChange={e => form.setData('note', e.target.value)} placeholder="What caught your eye?"/>
                    <div className="field-caption">{form.data.note.length}/1000</div>
                    {Object.values(form.errors).map((message, i) => <p className="error-text" key={i} role="alert">{message}</p>)}
                    <div className="dialog-actions">
                        <button type="button" className="button button-outline" onClick={onClose}>Cancel</button>
                        <button type="submit" className="button button-dark" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save to journal'}</button>
                    </div>
                </form>
            </div>
        </dialog>
    );
}
