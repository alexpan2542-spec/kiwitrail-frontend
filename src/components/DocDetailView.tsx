import GradeIcon from "../icons/GradeIcon";
import MarkerIcon from "../icons/MarkerIcon";
import { TRACK_GRADES, type TrackGradeName } from "../icons/iconShapes";
import type { SelectedItem } from "../type/SearchResult";
import type {
  DocBlock,
  DocContent,
  DocKeyFact,
  DocRelatedItem,
} from "../type/DocDetail";
import "./DocDetailView.css";

// DOC's label for the time + grade fact is the activity ("Walking and
// tramping"); this says what the tile shows
const FACT_LABELS: Record<string, string> = { Difficulty: "Time and grade" };

// "7–8 hr Grade 3: Intermediate Grade 5: Expert" -> "Expert": the hardest
// grade named in the text (the icon must never make a track look easier)
function hardestGradeIn(text: string | null): TrackGradeName | null {
  if (!text) return null;
  const found = TRACK_GRADES.filter((grade) =>
    new RegExp(`\\b${grade}\\b`, "i").test(text),
  );
  return found.at(-1) ?? null; // TRACK_GRADES goes from easiest to hardest
}

// A long fact (a sentence, or a list) gets the grid's full width
function isWide(fact: DocKeyFact): boolean {
  return fact.items.length > 0 || (fact.text?.length ?? 0) > 34;
}

// "2026-12-26T22:59:56+13:00" -> "26 Dec 2026"
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-NZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type DocDetailViewProps = {
  doc: DocContent;
  // A related item that is in our data was clicked: open its page
  onSelectRelated: (item: SelectedItem) => void;
};

// What we copied from the item's DOC page, in the order a walker needs it:
// check alerts → notices → key facts → what's special → booking → the long
// sections → nearby → who to ask → credit. ItemDetail shows the photos and
// the header above this.
function DocDetailView({ doc, onSelectRelated }: DocDetailViewProps) {
  return (
    <div className="doc-detail">
      {/* Alerts and closures are only on DOC's live page (we can't copy
          them), and they matter for safety: say so first */}
      {doc.url && (
        <p className="doc-detail__live">
          <WarningIcon />
          <span>
            Check{" "}
            <a href={doc.url} target="_blank" rel="noopener noreferrer">
              alerts and closures on DOC
            </a>{" "}
            before you go.
          </span>
        </p>
      )}

      {doc.notices.map((notice, i) => (
        <div key={i} className="doc-detail__notice" role="note">
          {notice.title && (
            <p className="doc-detail__notice-title">{notice.title}</p>
          )}
          <Blocks blocks={notice.blocks} />
        </div>
      ))}

      {doc.key_facts.length > 0 && (
        <dl className="doc-detail__facts">
          {doc.key_facts.map((fact, i) => {
            const grade =
              fact.category === "Difficulty" ? hardestGradeIn(fact.text) : null;
            return (
              <div
                key={i}
                className={`doc-detail__fact${isWide(fact) ? " is-wide" : ""}`}
              >
                <dt>
                  {(fact.category && FACT_LABELS[fact.category]) ??
                    fact.label ??
                    "Details"}
                </dt>
                <dd>
                  {grade && <GradeIcon grade={grade} size={18} title={grade} />}
                  {fact.items.length > 0 ? fact.items.join(", ") : fact.text}
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      {doc.highlights.length > 0 && (
        <ul className="doc-detail__highlights">
          {doc.highlights.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      )}
      {doc.intro && <p className="doc-detail__intro">{doc.intro}</p>}

      {doc.booking_url && (
        <a
          className="doc-detail__book"
          href={doc.booking_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Book on DOC
        </a>
      )}

      {/* The long sections: native <details> open and close with the
          keyboard and screen readers, no extra code. The first is open. */}
      {doc.sections.length > 0 && (
        <div className="doc-detail__sections">
          {doc.sections.map((section, i) => (
            <details key={section.title} open={i === 0}>
              <summary>{section.title}</summary>
              <Blocks blocks={section.blocks} />
            </details>
          ))}
        </div>
      )}

      {doc.related.length > 0 && (
        <RelatedList related={doc.related} onSelect={onSelectRelated} />
      )}

      {doc.contact?.name && (
        <section className="doc-detail__block doc-detail__contact">
          <h3>Ask a visitor centre</h3>
          <p>
            {doc.contact.hours_url ? (
              <a
                href={doc.contact.hours_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {doc.contact.name}
              </a>
            ) : (
              doc.contact.name
            )}
          </p>
          {doc.contact.phone && (
            <p>
              <a href={`tel:${doc.contact.phone.replace(/\s/g, "")}`}>
                {doc.contact.phone}
              </a>
            </p>
          )}
        </section>
      )}

      {/* DOC's text is CC BY 4.0: credit DOC and link the source */}
      <footer className="doc-detail__source">
        <p>
          {doc.attribution}
          {doc.copied_at && `. Copied ${formatDate(doc.copied_at)}.`}
        </p>
        {doc.url && (
          <a href={doc.url} target="_blank" rel="noopener noreferrer">
            View this page on doc.govt.nz
          </a>
        )}
      </footer>
    </div>
  );
}

// A section's (or notice's) blocks, in page order
function Blocks({ blocks }: { blocks: DocBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "heading":
            return <h4 key={i}>{block.text}</h4>;
          case "subheading":
            return <h5 key={i}>{block.text}</h5>;
          case "paragraph":
            return <p key={i}>{block.text}</p>;
          case "list":
            return (
              <ul key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            );
          case "link":
            return block.url ? (
              <p key={i}>
                <a href={block.url} target="_blank" rel="noopener noreferrer">
                  {block.text}
                </a>
              </p>
            ) : null;
        }
      })}
    </>
  );
}

type RelatedListProps = {
  related: DocRelatedItem[];
  onSelect: (item: SelectedItem) => void;
};

// "Tracks to this hut", "Huts on this track"...: grouped by DOC's heading.
// An item we have opens in the app (a button); others link to DOC.
function RelatedList({ related, onSelect }: RelatedListProps) {
  const groups = new Map<string, DocRelatedItem[]>();
  for (const item of related) {
    const group = item.group ?? "Nearby";
    groups.set(group, [...(groups.get(group) ?? []), item]);
  }

  return (
    <>
      {[...groups].map(([group, items]) => (
        <section key={group} className="doc-detail__block">
          <h3>{group}</h3>
          <ul className="doc-detail__related">
            {items.map((item) => {
              const facts = Object.values(item.facts).join(" · ");
              const content = (
                <>
                  {item.item_type ? (
                    <MarkerIcon name={item.item_type} kind="item" size={26} />
                  ) : (
                    <span className="doc-detail__related-dot" aria-hidden="true" />
                  )}
                  <span>
                    <span className="doc-detail__related-name">{item.title}</span>
                    {facts && (
                      <span className="doc-detail__related-facts">{facts}</span>
                    )}
                  </span>
                </>
              );
              const { item_type: type, item_id: id } = item;
              return (
                <li key={item.url}>
                  {type && id !== null ? (
                    <button
                      type="button"
                      onClick={() =>
                        onSelect({
                          type,
                          id,
                          name: item.title,
                          region: item.place,
                          thumbnail_url: item.thumbnail_url,
                        })
                      }
                    >
                      {content}
                    </button>
                  ) : (
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {content}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

function WarningIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.5L2.5 20h19L12 3.5zM12 10v4.5M12 17.2v.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default DocDetailView;
