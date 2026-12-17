interface FooterProps {
  totalVisits: number | null;
}

function Footer({ totalVisits }: FooterProps) {
  return (
    <footer className="border-t border-border-subtle bg-surface/60 px-4 py-5">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-xs text-gray-muted sm:flex-row">
        <p>© {new Date().getFullYear()} AI Weather Forecast</p>
      </div>
    </footer>
  );
}

export default Footer;
