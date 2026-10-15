/** Add verified reference sections to an existing LOCAL review database through the CMS API.
 * Existing authored fields and sections are preserved. Re-running is a no-op. */
import { readFile } from "node:fs/promises";
import { initialDocuments } from "../src/lib/cms/seed";
import { blankTranslation, type Draft } from "../src/lib/cms/model";
const origin = "http://127.0.0.1:3000";
async function main() {
  const credentials = await readFile(".data/LOCAL-ACCESS.txt", "utf8");
  const login = await fetch(`${origin}/api/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({
      email: credentials.match(/Email: (.+)/)![1],
      password: credentials.match(/Password: (.+)/)![1],
    }),
  });
  if (!login.ok) throw new Error(`Login ${login.status}`);
  const cookie = login.headers.get("set-cookie")!.split(";")[0];
  async function api(data: unknown) {
    const r = await fetch(`${origin}/api/cms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: origin,
        Cookie: cookie,
      },
      body: JSON.stringify(data),
    });
    const body = await r.json();
    if (!r.ok) throw new Error(body.error);
    return body;
  }
  const snapshot = await (
    await fetch(`${origin}/api/cms`, { headers: { Cookie: cookie } })
  ).json();
  for (const entry of initialDocuments().filter((x) =>
    ["mango-nectar", "guava-nectar", "apple-drink", "tropical-drink"].includes(
      x.doc.id,
    ),
  )) {
    for (const locale of ["en", "fa-AF", "ps-AF"]) {
      const draft = snapshot.drafts.find(
        (d: Draft) => d.document_id === entry.doc.id && d.locale === locale,
      ) as Draft;
      const content = structuredClone(draft.content),
        additions =
          locale === "en" ? entry.content : blankTranslation(entry.content);
      for (const section of additions.sections) {
        if (!content.sections.some((s) => s.id === section.id))
          content.sections.push(section);
      }
      if (locale === "en") {
        const hero = content.sections.find((s) => s.id === "hero")!,
          source = entry.content.sections.find((s) => s.id === "hero")!;
        for (const [key, value] of Object.entries(source.fields)) {
          if (!hero.fields[key]) hero.fields[key] = value;
        }
      }
      if (JSON.stringify(content) === JSON.stringify(draft.content)) continue;
      const saved = await api({
        op: "save",
        id: entry.doc.id,
        locale,
        version: draft.version,
        content,
      });
      if (locale === "en" && draft.status === "published")
        await api({
          op: "publish",
          id: entry.doc.id,
          locale,
          version: saved.draft.version,
        });
      console.log(`Added verified source content: ${entry.doc.id} ${locale}`);
    }
  }
  // Preserve the established Sippy crop behavior while enabling focal-point editing.
  for (const draft of snapshot.drafts.filter(
    (d: Draft) => d.document_id === "sippy-home",
  )) {
    const content = structuredClone(draft.content);
    const artwork = content.sections.find((s: any) => s.id === "artwork");
    let changed = false;
    for (const m of Object.values(artwork.media) as any[]) {
      if (m.src.startsWith("/assets/") && m.fit === "contain") {
        m.fit = "cover";
        changed = true;
      }
    }
    if (changed) {
      const saved = await api({
        op: "save",
        id: "sippy-home",
        locale: draft.locale,
        version: draft.version,
        content,
      });
      if (draft.status === "published")
        await api({
          op: "publish",
          id: "sippy-home",
          locale: draft.locale,
          version: saved.draft.version,
        });
    }
  }
  for (const id of ["peach-nectar", "tropical-nectar"]) {
    for (const draft of snapshot.drafts.filter(
      (d: Draft) => d.document_id === id && d.version === 1,
    )) {
      const content = structuredClone(draft.content);
      delete content.sections[0].media.fruit;
      const saved = await api({
        op: "save",
        id,
        locale: draft.locale,
        version: draft.version,
        content,
      });
      if (draft.status === "published")
        await api({
          op: "publish",
          id,
          locale: draft.locale,
          version: saved.draft.version,
        });
    }
  }
  const settings = snapshot.drafts.find(
    (d: Draft) => d.document_id === "settings" && d.locale === "en",
  ) as Draft;
  if (
    settings.version === 1 &&
    settings.content.sections.find((s) => s.id === "fonts")?.fields.english ===
      "inter"
  ) {
    const content = structuredClone(settings.content);
    content.sections.find((s) => s.id === "fonts")!.fields.english = "";
    const saved = await api({
      op: "save",
      id: "settings",
      locale: "en",
      version: settings.version,
      content,
    });
    await api({
      op: "publish",
      id: "settings",
      locale: "en",
      version: saved.draft.version,
    });
  }
  await fetch(`${origin}/api/auth`, {
    method: "DELETE",
    headers: { Origin: origin, Cookie: cookie },
  });
}
main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
