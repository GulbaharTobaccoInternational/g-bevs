const columns = [
  ["Home", "Products", "Contact", "FAQ", "Terms & Conditions"],
  ["Careers", "Offices", "Regulations", "Certifications", "Permissions"],
  ["Product information", "Preservatives", "Content", "Graph", "Sitemap"],
];
export function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-inner">
        <img
          className="footer-logo"
          src="/assets/logo.svg"
          width="167"
          height="81"
          alt="Sippy"
        />
        <div className="footer-columns">
          {columns.map((items, i) => (
            <div key={i} className={`footer-column column-${i}`}>
              {items.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          ))}
        </div>
        <div className="footer-contact">
          <p>contact@g-bevs.com</p>
          <hr />
          <p>00 11 22 33 44 55</p>
        </div>
      </div>
    </footer>
  );
}
