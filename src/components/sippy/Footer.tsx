"use client";
import {
  SharedCopy,
  useAsset,
  useLocalLink,
  useSite,
} from "../site/ContentContext";
export function Footer() {
  const d = useSite(),
    link = useLocalLink(),
    logo = useAsset("logo.svg");
  const fields =
    d.settings.sections.find((s) => s.id === "identity")?.fields || {};
  const items = [...d.navigation.sections, ...d.settings.sections].filter(
    (s) => s.layout === "links" && s.visible,
  );
  return (
    <footer className="footer" id="contact">
      <div className="footer-inner">
        <img
          className="footer-logo"
          src={logo?.src || "/assets/logo.svg"}
          width="167"
          height="81"
          alt={d.brand?.title || "Sippy"}
        />
        <div className="footer-columns">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`footer-column column-${i}`}>
              {items
                .filter((_, n) => n % 3 === i)
                .map((s, n) => (
                  <p key={`${s.id}-${n}`}>
                    <a href={link(s.fields.href)}>
                      <SharedCopy
                        source={
                          d.navigation.sections.some((n) => n.id === s.id)
                            ? "navigation"
                            : "settings"
                        }
                        section={s.id}
                        field="label"
                      />
                    </a>
                  </p>
                ))}
            </div>
          ))}
        </div>
        <div className="footer-contact">
          {fields.email && (
            <p>
              <a href={`mailto:${fields.email}`}>
                <SharedCopy
                  source="settings"
                  section="identity"
                  field="email"
                />
              </a>
            </p>
          )}
          {fields.phone && (
            <>
              <hr />
              <p>
                <SharedCopy
                  source="settings"
                  section="identity"
                  field="phone"
                />
              </p>
            </>
          )}
          <p>
            <SharedCopy
              source="settings"
              section="identity"
              field="copyright"
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
