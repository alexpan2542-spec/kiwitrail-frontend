import "./HelpTopics.css";

type Source = {
  what: string;
  who: string;
  url: string;
  licence: string;
};

// Where each kind of data comes from, with its licence. Most need a credit
// (CC BY 4.0, ODbL): this page is part of giving it. A new source = one more
// line here.
const SOURCES: Source[] = [
  {
    what: "Tracks, huts and campsites",
    who: "Department of Conservation (DOC) open data",
    url: "https://www.doc.govt.nz/our-work/maps-and-data/",
    licence: "CC BY 4.0",
  },
  {
    what: "Descriptions and photos on the detail pages",
    who: "DOC website",
    url: "https://www.doc.govt.nz/",
    licence: "CC BY 4.0; each photo shows its own credit",
  },
  {
    what: "Photos where DOC has none we may use",
    who: "Wikimedia Commons",
    url: "https://commons.wikimedia.org/",
    licence: "CC BY, CC BY-SA or public domain; each photo shows its own credit",
  },
  {
    what: "Place names (peaks, lakes, rivers, towns)",
    who: "New Zealand Gazetteer, LINZ",
    url: "https://gazetteer.linz.govt.nz/",
    licence: "CC BY 4.0",
  },
  {
    what: "Regions, districts and suburbs",
    who: "Stats NZ",
    url: "https://www.stats.govt.nz/",
    licence: "CC BY 4.0",
  },
  {
    what: "Track heights",
    who: "NZ 8m Digital Elevation Model, LINZ",
    url: "https://data.linz.govt.nz/",
    licence: "CC BY 4.0",
  },
  {
    what: "Toilets, parking, viewpoints, water, shelters and peaks",
    who: "OpenStreetMap contributors",
    url: "https://www.openstreetmap.org/copyright",
    licence: "ODbL",
  },
  {
    what: "Weather forecast links",
    who: "NIWA",
    url: "https://www.niwa.co.nz/",
    licence: "links to NIWA's forecasts",
  },
];

const MAPS: Source[] = [
  {
    what: "Street map",
    who: "OpenStreetMap",
    url: "https://www.openstreetmap.org/copyright",
    licence: "ODbL",
  },
  {
    what: "NZ Topo map, and the 3D view's aerial photos and terrain",
    who: "LINZ Basemaps",
    url: "https://basemaps.linz.govt.nz/",
    licence: "CC BY 4.0",
  },
  {
    what: "Satellite photos",
    who: "Esri World Imagery",
    url: "https://www.esri.com/",
    licence: "Esri terms of use",
  },
];

function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ul>
      {sources.map((source) => (
        <li key={source.what}>
          <strong>{source.what}</strong>:{" "}
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.who}
          </a>{" "}
          <span className="help-topic__licence">({source.licence})</span>
        </li>
      ))}
    </ul>
  );
}

// Help topic "Where our data comes from"
export default function DataSources() {
  return (
    <div className="help-topic">
      <section>
        <h3>Data</h3>
        <SourceList sources={SOURCES} />
      </section>

      <section>
        <h3>Map backgrounds</h3>
        <SourceList sources={MAPS} />
      </section>

      <p className="help-topic__note">
        KiwiTrail is a learning project. It is not run by or linked to DOC, LINZ or the other
        sources. Data can be out of date: the DOC website has the latest track information.
      </p>
    </div>
  );
}
