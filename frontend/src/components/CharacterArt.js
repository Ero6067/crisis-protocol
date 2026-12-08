import { useState, useEffect } from 'react'
import { initials, imageSrc } from '../utils'

// Shows a character's photo, or an initials placeholder when there is no image
// or it fails to load (e.g. a linked AMG image that moved or was blocked).
//
// Optional `imageFocus: { x, y, zoom }` on the character frames one figure in a
// shared pack photo: x / y are the centre of the figure (in % of the photo),
// zoom is how far to zoom in (1 = whole photo).
const CharacterArt = ({ character, alt = '', placeholderSize }) => {
  const [failed, setFailed] = useState(false)
  const src = imageSrc(character)

  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <div
        className="art-placeholder"
        aria-hidden="true"
        style={placeholderSize ? { fontSize: placeholderSize } : undefined}
      >
        {initials(character.name)}
      </div>
    )
  }

  // Zoom in and move the focus point (x%, y% of the photo) to the centre of the frame.
  const f = character.imageFocus
  const style = f
    ? {
        transform: `scale(${f.zoom ?? 1}) translate(${50 - (f.x ?? 50)}%, ${50 - (f.y ?? 50)}%)`,
      }
    : undefined

  return (
    <img
      src={src}
      alt={alt}
      style={style}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}

export default CharacterArt
