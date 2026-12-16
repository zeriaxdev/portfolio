export default function Footer() {
  return (
    <footer className="site-footer small">
      <span>© {new Date().getFullYear()} zeriax</span>
      <span className="site-footer-links">
        <a className="t-link" href="mailto:contact@zeriax.com">Email</a>
        <a className="t-link" href="/cv">CV</a>
        {process.env.NODE_ENV === "development" && <a className="t-link" href="/rss.xml">RSS</a>}
      </span>
    </footer>
  );
}
