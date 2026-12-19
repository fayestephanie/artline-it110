import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ArtImage({ artwork, eager = false, className = '' }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [artwork.image]);

    return (
        <div className={'art-image ' + className}>
            {artwork.image && !failed ? <img src={artwork.image} alt={artwork.title} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)}/> :
                <div className="image-unavailable"><ImageOff size={25} strokeWidth={1.3}/><span>Image unavailable</span></div>}
        </div>
    );
}
