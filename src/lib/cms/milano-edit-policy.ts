import { isDeepStrictEqual } from "node:util";
import type { Content } from "./model";
/** Compare immutable layout/media separately from the permitted text/typography. */
export function milanoTextEditOnly(before: Content, after: Content) {
  const immutable = (c: Content) => ({
    ...c,
    typography: {},
    sections: c.sections.map((s) => ({
      ...s,
      typography: {},
      elementTypography: {},
      fields: Object.fromEntries(
        Object.entries(s.fields).map(([k, v]) => [
          k,
          /(href|url|destination)$/i.test(k) || k === "editorNote" ? v : "",
        ]),
      ),
    })),
  });
  return isDeepStrictEqual(immutable(before), immutable(after));
}
