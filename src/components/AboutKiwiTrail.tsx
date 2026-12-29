import "./HelpTopics.css";

type Tech = { part: string; tools: string };

// The main tools, one line per part of the app. A new tool = one more line here.
const TECH: Tech[] = [
  {
    part: "Website",
    tools: "React 19 and TypeScript, built with Vite",
  },
  {
    part: "Maps",
    tools: "Leaflet (react-leaflet) for the 2D map, MapLibre GL for the 3D view, Supercluster for the marker groups",
  },
  {
    part: "API",
    tools: "Python with FastAPI and Pydantic",
  },
  {
    part: "Database",
    tools: "PostgreSQL with PostGIS for maps, distances and areas",
  },
  {
    part: "Data import",
    tools: "Python scripts that load and clean the open data (see Where our data comes from)",
  },
  {
    part: "Sign-in",
    tools: "Google sign-in, only for saving trails, likes and comments",
  },
  {
    part: "Quality",
    tools: "pytest for the API, oxlint and TypeScript checks for the website",
  },
];

// Help topic "About KiwiTrail": what it is, who it's for, what it's built with and
// how it works behind the scenes.
export default function AboutKiwiTrail() {
  return (
    <div className="help-topic">
      <section>
        <h3>What is KiwiTrail?</h3>
        <p>
          KiwiTrail is a map for finding walks, tramps, huts and campsites across New
          Zealand. You can search by place or name, filter by difficulty and time, see each
          track on the map (in 2D or 3D) and read its details, photos and the latest links from
          DOC.
        </p>
      </section>

      <section>
        <h3>Who is it for?</h3>
        <ul>
          <li>Locals and visitors planning a day walk or an overnight tramp.</li>
          <li>Families looking for an easy, short walk near where they are.</li>
          <li>Trampers who want to find huts and campsites and look at the terrain first.</li>
        </ul>
      </section>

      <section>
        <h3>What is it built with?</h3>
        <ul>
          {TECH.map((tech) => (
            <li key={tech.part}>
              <strong>{tech.part}</strong>: {tech.tools}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>How does it work?</h3>
        <ol>
          <li>
            <strong>Collect:</strong> import scripts download open data (DOC tracks, huts and
            campsites, LINZ place names and heights, OpenStreetMap facilities) and clean it.
          </li>
          <li>
            <strong>Store:</strong> everything goes into one PostgreSQL database. PostGIS
            stores the map shapes, so the database can answer questions like "which tracks are
            in this part of the map?"
          </li>
          <li>
            <strong>Serve:</strong> the FastAPI API answers the website's questions (search,
            map markers, a track's details) with small JSON replies.
          </li>
          <li>
            <strong>Show:</strong> the React website draws the map and the results. It asks
            the API only for the part of the map you can see, so it stays fast.
          </li>
        </ol>
      </section>

      <p className="help-topic__note">
        KiwiTrail is a non-commercial learning project. Photos are shown from their owners'
        websites, with credits; the app stores only links.
      </p>
    </div>
  );
}
