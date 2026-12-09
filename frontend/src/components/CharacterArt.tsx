import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import { initials, imageSrc } from "../utils";
import type { Character } from "../../../shared/types";

interface Props {
  character: Character;
  alt?: string;
  /** Font size of the initials placeholder, e.g. '8rem'. */
  placeholderSize?: string;
}

// Shows a character's photo, or an initials placeholder when there is no image
// or it fails to load (e.g. a linked AMG image that moved or was blocked).
//
// Optional `imageFocus: { x, y, zoom }` on the character frames one figure in a
// shared pack photo: x / y are the centre of the figure (in % of the photo),
// zoom is how far to zoom in (1 = whole photo).
const CharacterArt = ({ character, alt = "", placeholderSize }: Props) => {
  const [failed, setFailed] = useState(false);
  const src = imageSrc(character);

  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div
        className="art-placeholder"
        aria-hidden="true"
        style={placeholderSize ? { fontSize: placeholderSize } : undefined}
      >
        {initials(character.name)}
      </div>
    );
  }

  // Zoom in and move the focus point (x%, y% of the photo) to the centre of the frame.
  const f = character.imageFocus;
  const style: CSSProperties | undefined = f
    ? { transform: `scale(${f.zoom}) translate(${50 - f.x}%, ${50 - f.y}%)` }
    : undefined;

  return (
    <img
      src={src}
      alt={alt}
      style={style}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
};

export default CharacterArt;
