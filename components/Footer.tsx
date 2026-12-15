export default function Footer() {
  return (
    <footer className="site-footer wrap">
      <div className="footer-row">
        <p className="t-small footer-mark">© {new Date().getFullYear()} zeriax</p>
        <nav className="footer-links" aria-label="Elsewhere">
          <a href="mailto:contact@zeriax.com" className="t-link t-small">Email</a>
          <a href="https://github.com/zeriaxdev/" target="_blank" rel="noopener noreferrer" className="t-link t-small">GitHub</a>
          <a href="/pgpkey.txt" className="t-link t-small">PGP</a>
          <a href="/rss.xml" className="t-link t-small">RSS</a>
        </nav>
      </div>
    </footer>
  );
}
