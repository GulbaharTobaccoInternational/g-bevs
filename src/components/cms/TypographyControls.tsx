"use client";
import type { Typography, Font, Locale } from "@/lib/cms/model";
export function TypeControls({
  value,
  onChange,
  fonts,
  locale,
  resetLabel = "Restore original text style",
}: {
  value: Typography;
  onChange: (t: Typography) => void;
  fonts: Font[];
  locale: Locale;
  resetLabel?: string;
}) {
  const available = fonts.filter((f) => f.locales.includes(locale));
  const selectedFont = available.find((f) => f.id === value.font);
  return (
    <div className="type-controls">
      <style>
        {available
          .map(
            (f) =>
              `@font-face{font-family:${JSON.stringify(f.family)};src:url(${JSON.stringify(f.src)});font-display:swap;font-weight:${f.weight}}`,
          )
          .join("\n")}
      </style>
      <label>
        Font
        <select
          value={value.font || ""}
          onChange={(e) =>
            onChange({ ...value, font: e.target.value || undefined })
          }
        >
          <option value="">Original font</option>
          {available.map((f) => (
            <option value={f.id} key={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </label>
      <div
        className="cms-font-preview"
        style={{ fontFamily: selectedFont?.family }}
        dir={locale === "en" ? "ltr" : "rtl"}
      >
        {locale === "en"
          ? "Fresh ideas, your way"
          : locale === "ps-AF"
            ? "پښتو"
            : "دری"}
      </div>
      <details>
        <summary>Choose by appearance</summary>
        <div className="cms-font-picker">
          {available.map((f) => (
            <button
              type="button"
              key={f.id}
              aria-pressed={f.id === value.font}
              onClick={() => onChange({ ...value, font: f.id })}
            >
              <span style={{ fontFamily: f.family }}>
                {locale === "en" ? "Aa" : "پښتو · دری"}
              </span>
              <small>{f.name}</small>
            </button>
          ))}
        </div>
      </details>
      <div className="cms-form-grid">
        <label>
          Text size
          <input
            type="number"
            min={12}
            max={140}
            step={1}
            placeholder="Original size"
            value={value.size ?? ""}
            onChange={(e) =>
              onChange({
                ...value,
                size:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          />
        </label>
        <label>
          Alignment
          <select
            value={value.align || ""}
            onChange={(e) =>
              onChange({
                ...value,
                align: (e.target.value || undefined) as Typography["align"],
              })
            }
          >
            <option value="">Original</option>
            <option value="start">Start</option>
            <option value="center">Center</option>
            <option value="end">End</option>
          </select>
        </label>
      </div>
      <details>
        <summary>Advanced text settings</summary>
        <div className="cms-form-grid">
          {(
            [
              { key: "weight", name: "Weight", min: 100, max: 900, step: 100 },
              {
                key: "lineHeight",
                name: "Line height",
                min: 0.9,
                max: 2.5,
                step: 0.1,
              },
              {
                key: "spacing",
                name: "Letter spacing",
                min: -2,
                max: 8,
                step: 0.1,
              },
            ] as const
          ).map((f) => (
            <label key={f.key}>
              {f.name}
              <input
                type="number"
                value={value[f.key] ?? ""}
                min={f.min}
                max={f.max}
                step={f.step}
                placeholder="Original"
                onChange={(e) =>
                  onChange({
                    ...value,
                    [f.key]:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </label>
          ))}
        </div>
      </details>
      <button
        className="cms-text-button"
        type="button"
        onClick={() => onChange({})}
      >
        {resetLabel}
      </button>
    </div>
  );
}
