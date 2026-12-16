export default function Footer() {
  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="site-footer-inner">
        <span>© {new Date().getFullYear()} zeriax</span>
        <span className="site-footer-links">
          <a className="t-link" href="mailto:contact@zeriax.com">Email</a>
          <a className="t-link" href="https://github.com/zeriaxdev" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="t-link" href="/pgpkey.txt">PGP</a>
          <a className="t-link" href="/rss.xml">RSS</a>
        </span>
      </div>
    </footer>
  );
}
