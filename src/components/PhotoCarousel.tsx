import { useRef, useState } from "react";
import type { DocPhoto } from "../type/DocDetail";
import "./PhotoCarousel.css";

type PhotoCarouselProps = {
  photos: DocPhoto[];
};

// The photos at the top of the detail page. One photo: just the photo.
// More: a carousel. The slides are a row that scrolls sideways with CSS
// scroll-snap, so swiping (phone) and trackpad scrolling work with no extra
// code; the arrow buttons and the dots scroll that same row. The current
// slide is worked out from the row's scroll position, so every way of moving
// keeps the counter and the credit right.
function PhotoCarousel({ photos }: PhotoCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  if (photos.length === 0) {
    return null;
  }
  const many = photos.length > 1;

  function goTo(index: number) {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function onScroll() {
    const track = trackRef.current;
    if (track) {
      setCurrent(Math.round(track.scrollLeft / track.clientWidth));
    }
  }

  return (
    <section
      className="photo-carousel"
      aria-roledescription={many ? "carousel" : undefined}
      aria-label="Photos"
    >
      <div className="photo-carousel__frame">
        <div
          ref={trackRef}
          className="photo-carousel__track"
          onScroll={many ? onScroll : undefined}
          // Focusable, so the keyboard's arrow keys can scroll it too
          tabIndex={many ? 0 : undefined}
        >
          {photos.map((photo, i) => (
            <div
              key={photo.url}
              className="photo-carousel__slide"
              role={many ? "group" : undefined}
              aria-roledescription={many ? "slide" : undefined}
              aria-label={many ? `${i + 1} of ${photos.length}` : undefined}
            >
              <img
                src={photo.display_url}
                alt={photo.alt ?? photo.caption ?? ""}
                // "No derivatives" licence: show the whole photo, uncropped
                className={photo.may_crop ? undefined : "is-whole"}
                // The first photo shows at once; the others load when needed
                loading={i === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>

        {many && (
          <>
            <button
              type="button"
              className="photo-carousel__arrow photo-carousel__arrow--prev"
              aria-label="Previous photo"
              disabled={current === 0}
              onClick={() => goTo(current - 1)}
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              className="photo-carousel__arrow photo-carousel__arrow--next"
              aria-label="Next photo"
              disabled={current === photos.length - 1}
              onClick={() => goTo(current + 1)}
            >
              <Chevron direction="right" />
            </button>
            <span className="photo-carousel__count" aria-hidden="true">
              {current + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      <div className="photo-carousel__below">
        <PhotoCredit photo={photos[current] ?? photos[0]} />
        {many && (
          <div className="photo-carousel__dots">
            {photos.map((photo, i) => (
              <button
                key={photo.url}
                type="button"
                aria-label={`Photo ${i + 1}`}
                aria-current={i === current ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// "Photo: Ben Naley · CC BY-NC 4.0", the licence linked to its terms. A CC
// licence needs the author, the licence and a link to it; DOC asks for
// its credit too. A Commons photo also says where it is from, linked to its
// own page there: "Photo: A. Walker · CC BY-SA 4.0 · Wikimedia Commons".
function PhotoCredit({ photo }: { photo: DocPhoto }) {
  const isDoc = photo.licence === "doc";
  const credit = photo.credit ?? (isDoc ? "DOC" : "Unknown");
  return (
    <p className="photo-carousel__credit">
      Photo: {credit}
      {/* "DOC · DOC" says nothing new: the licence is shown for CC photos */}
      {!isDoc && (
        <>
          {" · "}
          {photo.licence_url ? (
            <a href={photo.licence_url} target="_blank" rel="noopener noreferrer">
              {photo.licence_name}
            </a>
          ) : (
            photo.licence_name
          )}
        </>
      )}
      {photo.source === "commons" && (
        <>
          {" · "}
          {photo.source_url ? (
            <a href={photo.source_url} target="_blank" rel="noopener noreferrer">
              Wikimedia Commons
            </a>
          ) : (
            "Wikimedia Commons"
          )}
        </>
      )}
    </p>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default PhotoCarousel;
