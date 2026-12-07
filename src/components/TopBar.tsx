interface TopBarProps {
  onJumpToControl: () => void;
}

const NAV_LINKS = [
  { href: '#control', label: 'Zones' },
  { href: '#pipeline', label: 'Architecture' },
  { href: '#analytics', label: 'Analytics' },
  { href: '#field', label: 'Field View' },
];

export function TopBar({ onJumpToControl }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6E0] bg-[#F9FAF8]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-serif text-lg font-semibold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          Precision Irrigation
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#111827] hover:underline hover:decoration-[#14532D]/60 hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onJumpToControl}
            className="min-h-[40px] cursor-pointer rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#166534] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            Zone Control
          </button>
        </div>
      </div>
    </header>
  );
}
