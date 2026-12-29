import { useEffect, useState } from "react";
import { itemKey, type ItemKey, type SelectedItem } from "../type/SearchResult";
import type { ItemDetailData } from "../type/DocDetail";

// What came back, and for which item. Keeping the key with it means an old
// answer is never shown for a new item: while the new one loads, the keys
// differ, so the hook returns "nothing yet". (The same idea as useTrackDetail.)
type Loaded =
  | { key: ItemKey; detail: ItemDetailData; failed: false }
  | { key: ItemKey; detail: null; failed: true };

// The selected item's detail page data: GET /api/trails/items/{type}/{id}.
// Loaded when the selection changes; a newer selection cancels the old load.
export function useItemDetail(item: SelectedItem | null): {
  detail: ItemDetailData | null;
  failed: boolean;
} {
  const [loaded, setLoaded] = useState<Loaded>();
  // The effect depends on type and id (plain values), not the item object:
  // the same item selected again from a reloaded list is a new object.
  const type = item?.type ?? null;
  const id = item?.id ?? null;
  const key = type !== null && id !== null ? itemKey({ type, id }) : null;

  useEffect(() => {
    if (type === null || id === null) return;
    const controller = new AbortController();

    async function load(key: ItemKey) {
      try {
        const response = await fetch(`/api/trails/items/${type}/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setLoaded({ key, detail: await response.json(), failed: false });
      } catch (error) {
        if (controller.signal.aborted) return; // another item was picked first
        console.error("Loading the item details failed:", error);
        setLoaded({ key, detail: null, failed: true });
      }
    }

    load(itemKey({ type, id }));
    return () => controller.abort();
  }, [type, id]);

  if (key === null || loaded?.key !== key) {
    return { detail: null, failed: false };
  }
  return { detail: loaded.detail, failed: loaded.failed };
}
