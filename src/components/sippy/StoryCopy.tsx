"use client";
import { Copy, useSection } from "../site/ContentContext";
export function StoryCopy({
  className,
  sectionId,
}: {
  className: string;
  sectionId: string;
}) {
  const s = useSection(sectionId);
  if (!s?.visible) return null;
  return (
    <section className={`story-copy ${className}`} data-section={sectionId}>
      <Copy section={sectionId} field="heading" as="h2" />
      <Copy section={sectionId} field="subtitle" as="p" className="script" />
      <Copy section={sectionId} field="body" as="p" className="description" />
    </section>
  );
}
