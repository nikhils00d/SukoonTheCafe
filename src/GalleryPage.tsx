import type { GalleryImage } from '../shared/content'
import './gallery.css'

export function Photo({ photo }: { photo: GalleryImage }) {
  return <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
}

export function GalleryPage({ photos, instagram }: { photos: GalleryImage[]; instagram?: string }) {
  return <section className="inner-page gallery-room" aria-labelledby="gallery-title">
    <div className="wrap">
      <h1 id="gallery-title">Inside Sukoon</h1>
      {photos.length > 0 ? <div className="photo-spread">
        {photos.map(photo => <figure className="print" key={photo.key}>
          <Photo photo={photo} />
          <figcaption>{photo.caption}</figcaption>
        </figure>)}
      </div> : <p>{instagram ? <>See more of Sukoon on <a href={instagram}>Instagram</a>.</> : 'Photos will be added here.'}</p>}
    </div>
  </section>
}
