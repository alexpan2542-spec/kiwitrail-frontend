// The filter panel's sections and chips, and the pure functions that work on
// them (no React). In their own file, so FilterPanel and MapFilters can both
// use them (a component file should only export components: Vite's fast
// refresh needs that).
import {
  parseRange,
  type CampsiteCategory,
  type Range,
  type SearchFilter,
  type TrackGrade,
} from "../type/SearchFilter";

// One choice in a section: `value` is what goes into the filter,
// `label` is what the user sees. (Which chips are checked comes from the
// filter state, not from here.)
type Choice = {
  value: string;
  label: string;
  tag?: string; // the small label after the Filters button, if not `label`
};

// The section names. A union, not `string`, so a typo such as "grades" for
// "grade" is a compile error instead of a case that never runs.
export type SectionName = "grade" | "time" | "length" | "hut" | "campsite";

// One section of the panel. "many" = checkboxes (pick any number);
// "one" = radio buttons (pick one, or none: click it again to clear it).
type Section = {
  name: SectionName;
  title: string;
  pick: "many" | "one";
  choices: Choice[];
};

// Within a section the choices mean OR (Easy or Intermediate);
// between sections, AND (Easy and under 3 hr).
export const SECTIONS: Section[] = [
  {
    name: "grade",
    title: "Track grade",
    pick: "many",
    choices: [
      { value: "Easiest", label: "Easiest" },
      { value: "Easy", label: "Easy" },
      { value: "Intermediate", label: "Intermediate" },
      { value: "Advanced", label: "Advanced" },
      { value: "Expert", label: "Expert" },
    ],
  },
  {
    name: "time",
    title: "Time",
    pick: "one",
    choices: [
      { value: "0-60", label: "Under 1 hr" },
      { value: "60-180", label: "1–3 hr" },
      { value: "180-360", label: "3–6 hr" },
      { value: "360-1440", label: "1 day" },
      { value: "1440-", label: "Multi-day" },
    ],
  },
  {
    name: "length",
    title: "Length",
    pick: "one",
    choices: [
      { value: "0-5", label: "Under 5 km" },
      { value: "5-10", label: "5–10 km" },
      { value: "10-20", label: "10–20 km" },
      { value: "20-", label: "Over 20 km" },
    ],
  },
  {
    name: "hut",
    title: "Huts",
    pick: "many",
    choices: [
      { value: "bookable", label: "Bookable only", tag: "Bookable huts" },
    ],
  },
  {
    name: "campsite",
    title: "Campsite type",
    pick: "many",
    choices: [
      { value: "Great Walk", label: "Great Walk" },
      { value: "Serviced", label: "Serviced" },
      { value: "Standard", label: "Standard" },
      { value: "Basic", label: "Basic" },
      { value: "Backcountry", label: "Backcountry" },
    ],
  },
];

// Adds the value to the list if it is not there, removes it if it is.
// Always returns a NEW array: React state must never be changed in place.
function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

// The same range? (Two objects with the same numbers are not === equal.)
function sameRange(a: Range | null, b: Range): boolean {
  return a !== null && a.min === b.min && a.max === b.max;
}

// Is this chip checked in this filter?
export function isChecked(
  filter: SearchFilter,
  section: SectionName,
  choice: string,
): boolean {
  switch (section) {
    case "grade":
      return filter.grades.includes(choice as TrackGrade);
    case "time":
      return sameRange(filter.timeMinutes, parseRange(choice));
    case "length":
      return sameRange(filter.lengthKm, parseRange(choice));
    case "hut":
      return filter.hutBookable;
    case "campsite":
      return filter.campsiteCategories.includes(choice as CampsiteCategory);
  }
}

// A chip was clicked: the NEW filter. Each case copies the filter (...filter)
// and replaces one field; the old object is never changed. A plain function
// (no state, no React), so it is easy to read and to test.
export function nextFilter(
  filter: SearchFilter,
  section: SectionName,
  choice: string,
): SearchFilter {
  switch (section) {
    case "grade":
      return { ...filter, grades: toggle(filter.grades, choice as TrackGrade) };
    case "time": {
      // Pick one; the same chip again = no time filter
      const range = parseRange(choice);
      return {
        ...filter,
        timeMinutes: sameRange(filter.timeMinutes, range) ? null : range,
      };
    }
    case "length": {
      const range = parseRange(choice);
      return {
        ...filter,
        lengthKm: sameRange(filter.lengthKm, range) ? null : range,
      };
    }
    case "hut":
      return { ...filter, hutBookable: !filter.hutBookable };
    case "campsite":
      return {
        ...filter,
        campsiteCategories: toggle(
          filter.campsiteCategories,
          choice as CampsiteCategory,
        ),
      };
  }
}

// The small labels after the Filters button: the text of every picked chip,
// in the panel's order ("Easy", "1–3 hr", "Bookable huts"). Made from
// SECTIONS, so the labels always match the panel.
export function filterTags(filter: SearchFilter): string[] {
  return SECTIONS.flatMap((section) =>
    section.choices
      .filter((choice) => isChecked(filter, section.name, choice.value))
      .map((choice) => choice.tag ?? choice.label),
  );
}
