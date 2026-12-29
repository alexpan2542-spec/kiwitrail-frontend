// GET /api/trails/items/{type}/{id}: one track, hut or campsite for the
// detail page. The same shape as the backend's ItemDetail (app/trails/
// schemas.py). `doc` is what the backend copied from the item's DOC page
// (etl/trails/fetch_doc_pages -> parse_doc_pages -> load_doc_pages).

import type { SearchResult } from "./SearchResult";

type ItemType = SearchResult["type"];

// A photo we may show: the backend never sends © or unknown-licence photos
export type DocPhoto = {
  url: string; // the original file (up to 1920 px)
  display_url: string; // DOC's 919 px copy: the one to show
  alt: string | null;
  caption: string | null;
  credit: string | null; // "Ben Naley", "Jo Smith / DOC"
  licence: string; // "doc", "cc-by-nc-4.0"...
  licence_name: string; // for the credit line: "DOC", "CC BY-NC 4.0"
  licence_url: string | null;
  may_crop: boolean; // false = "no derivatives": show the whole photo
  // Where it comes from: the item's DOC page, or Wikimedia Commons (used only
  // when DOC has no photo we may show)
  source: "doc" | "commons";
  source_url: string | null; // the photo's own page (Commons): the credit links to it
};

// One piece of a section, in page order
export type DocBlock = {
  kind: "heading" | "subheading" | "paragraph" | "list" | "link";
  text: string | null;
  items: string[]; // for a list
  url: string | null; // for a link
};

export type DocSection = {
  title: string; // "Getting there"
  blocks: DocBlock[];
};

// A boxed notice on DOC's page ("Use free park and ride to Milford Sound...")
export type DocNotice = {
  title: string | null;
  blocks: DocBlock[];
};

export type DocKeyFact = {
  label: string | null; // "Category", "Distance"
  icon: string | null; // DOC's icon name ("Basic-bivvies"), not ours
  category: string | null; // DOC's category: "Difficulty", "HutCategory"
  text: string | null; // "20.2 km one way"
  items: string[]; // a list fact: ["Car", "Campervan"]
};

export type DocRelatedItem = {
  group: string | null; // "Tracks to this hut"
  title: string;
  url: string; // its DOC page
  place: string | null;
  intro: string | null;
  facts: Record<string, string>; // {"Duration": "8-10 hr return", ...}
  thumbnail_url: string | null;
  // The same place in our data, when we have it: open it in the app
  item_type: ItemType | null;
  item_id: number | null;
};

export type DocContact = {
  name: string | null; // the visitor centre
  phone: string | null;
  hours_url: string | null;
};

export type DocContent = {
  url: string | null; // the page on doc.govt.nz: credit + live alerts
  attribution: string; // "Source: Department of Conservation (CC BY 4.0)"
  copied_at: string | null; // ISO date-time of our copy
  place: string | null; // "Tongariro National Park"
  region: string | null;
  intro: string | null;
  booking_url: string | null;
  photos: DocPhoto[]; // the hero first
  key_facts: DocKeyFact[];
  highlights: string[];
  notices: DocNotice[];
  sections: DocSection[];
  related: DocRelatedItem[];
  contact: DocContact | null;
};

export type ItemDetailData = {
  type: ItemType;
  id: number;
  key: string; // DOC's stable id (see SearchResult.key)
  name: string;
  region: string | null;
  lat: number;
  lng: number;
  thumbnail_url: string | null;
  source_page_url: string | null; // DOC's short link for this item
  // The photos to show: DOC's, or Commons photos when DOC has none we may show
  photos: DocPhoto[];
  // null: we have no copy of its DOC page (DOC has none, or the page is
  // about something else, e.g. a "hut removals" notice)
  doc: DocContent | null;
};
