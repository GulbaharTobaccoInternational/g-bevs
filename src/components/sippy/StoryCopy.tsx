import type { ReactNode } from "react";
export function StoryCopy({
  className,
  title,
  script,
  children,
}: {
  className: string;
  title: [string, string];
  script: string;
  children: ReactNode;
}) {
  return (
    <section className={`story-copy ${className}`}>
      <h2>
        {title[0]}
        <br />
        {title[1]}
      </h2>
      <p className="script">{script}</p>
      <p className="description">{children}</p>
    </section>
  );
}
