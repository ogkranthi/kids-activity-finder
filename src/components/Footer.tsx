export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h3>&#x1F9D2; KidsFinder</h3>
          <p>
            Automatically discovering and organizing kids activities from local community
            sources in the Chelmsford and Lowell, MA area.
          </p>
        </div>
        <div className="footer-sources">
          <h4>Monitored Sources</h4>
          <ul>
            <li>Chelmsford Recreation Department</li>
            <li>Chelmsford Public Library</li>
            <li>Greater Lowell YMCA</li>
            <li>Westford Recreation</li>
            <li>Dracut Recreation</li>
            <li>Billerica Recreation</li>
            <li>Tewksbury Recreation</li>
          </ul>
        </div>
        <div className="footer-disclaimer">
          <p>
            <strong>Disclaimer:</strong> Activity details are scraped from public sources and
            may not always be up to date. Always verify details with the original provider
            before registering.
          </p>
          <p className="footer-copy">&copy; 2026 KidsFinder. Built for the community.</p>
        </div>
      </div>
    </footer>
  );
}
