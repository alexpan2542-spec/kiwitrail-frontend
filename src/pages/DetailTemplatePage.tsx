import { useEffect, useState } from "react";
import ItemDetail from "../components/ItemDetail";
import { useItemDetail } from "../hooks/useItemDetail";
import type { SelectedItem } from "../type/SearchResult";
import type { SearchSuggestion } from "../type/SearchSuggestion";
import "./DetailTemplatePage.css";

// A page for checking the detail page: open /detail-template
// Not linked from the app. It shows the real detail page (ItemDetail with
// real data from /api/trails/items) in a frame the size of the result panel,
// for a few items that show its different parts.
const EXAMPLES: { label: string; type: SelectedItem["type"]; name: string }[] = [
  { label: "Track: a gallery + highlights", type: "track", name: "Tongariro Alpine Crossing" },
  { label: "Hut: a related track", type: "hut", name: "McIntosh Hut" },
  { label: "Campsite: a notice + facilities", type: "campsite", name: "Kiosk Creek Campsite" },
  { label: "Hut: no DOC page of its own", type: "hut", name: "Te Pua Hut" },
];

// The item's id comes from the search API (ids change when the data is
// re-imported, names don't)
async function findItem(type: string, name: string): Promise<SelectedItem | null> {
  const response = await fetch(`/api/trails/search?q=${encodeURIComponent(name)}`);
  const suggestions: SearchSuggestion[] = await response.json();
  // Case doesn't count: our data has "Mcintosh Hut", DOC's page "McIntosh Hut"
  const match = suggestions.find(
    (s) => s.type === type && s.name.toLowerCase() === name.toLowerCase(),
  );
  if (!match || (match.type !== "track" && match.type !== "hut" && match.type !== "campsite")) {
    return null;
  }
  return { type: match.type, id: match.id, name: match.name, region: match.context, thumbnail_url: null };
}

function DetailTemplatePage() {
  const [index, setIndex] = useState(0);
  const [item, setItem] = useState<SelectedItem | null>(null);
  const [notFound, setNotFound] = useState(false);
  const detail = useItemDetail(item);

  // Look up the chosen example (syncing with the server: an effect)
  useEffect(() => {
    let cancelled = false;
    const example = EXAMPLES[index];
    findItem(example.type, example.name).then((found) => {
      if (cancelled) return;
      setItem(found);
      setNotFound(found === null);
    });
    return () => {
      cancelled = true;
    };
  }, [index]);

  return (
    <div className="detail-template">
      <div className="detail-template__side">
        <h1>Detail page</h1>
        <p>Real data from /api/trails/items, in a result-panel-sized frame.</p>
        <div className="detail-template__tabs" role="group" aria-label="Example">
          {EXAMPLES.map((example, i) => (
            <button
              key={example.name}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>
      <div className="detail-template__panel">
        {notFound && <p className="detail-template__missing">Not found in the data.</p>}
        {item && (
          <ItemDetail
            key={`${item.type}-${item.id}`}
            item={item}
            detail={detail.detail}
            failed={detail.failed}
            onBack={() => {}}
            onSelectRelated={setItem}
          />
        )}
      </div>
    </div>
  );
}

export default DetailTemplatePage;
