export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--border-light)] bg-[var(--surface)]/60 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <p className="text-[11px] tracking-wide text-[var(--foreground-tertiary)]">
          Created by{' '}
          <span className="font-medium text-[var(--foreground-secondary)]">Youssef Boubouche</span>
          {' & '}
          <span className="font-medium text-[var(--foreground-secondary)]">Mohamed Ali Trifess</span>
        </p>
        <p className="text-[10px] text-[var(--foreground-tertiary)]">
          LayoutFlow v1.0
        </p>
      </div>
    </footer>
  );
}
