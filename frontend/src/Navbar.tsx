import { useEffect, useState } from "react";

interface NavbarProps {
  onDashboard: () => void;
}

export default function Navbar({ onDashboard }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 60);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const links = [
    { name: "Home", href: "#home" },
    { name: "Events", href: "#events" },
    { name: "Community", href: "#community" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 z-40 w-full transition-all duration-500 ${
        scrolled || menuOpen
          ? "border-b border-black/5 bg-white/90 text-[#500000] shadow-sm backdrop-blur-xl"
          : "bg-transparent text-white"
      }`}
    >
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-all duration-500 md:px-12 ${
          scrolled ? "py-4" : "py-6"
        }`}
      >
        {/* Logo */}

        <a
          href="#home"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3 transition-transform duration-300 hover:scale-105"
        >
          <span className="text-3xl font-black tracking-tight italic">
            COLSA
          </span>

          <div className="flex -skew-x-12 gap-1">
            <div className="h-4 w-3 bg-[#FCD116]" />
            <div className="h-4 w-2 bg-[#2055ad]" />
            <div className="h-4 w-2 bg-[#CE1126]" />
          </div>
        </a>

        {/* Desktop navigation */}

        <div className="hidden items-center gap-10 font-medium md:flex">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="nav-link"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Dashboard button */}

        <button
          onClick={onDashboard}
          className={`hidden cursor-pointer rounded-full border px-6 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 md:block ${
            scrolled
              ? "border-[#500000] bg-[#500000] text-white hover:bg-[#750000]"
              : "border-white/60 hover:bg-white hover:text-[#500000]"
          }`}
        >
          Officer Dashboard ↗
        </button>

        {/* Mobile menu button */}

        <button
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex cursor-pointer flex-col gap-1.5 p-3 md:hidden"
        >
          <span
            className={`h-0.5 w-6 bg-current transition-all duration-300 ${
              menuOpen ? "translate-y-2 rotate-45" : ""
            }`}
          />

          <span
            className={`h-0.5 w-6 bg-current transition-all duration-300 ${
              menuOpen ? "opacity-0" : ""
            }`}
          />

          <span
            className={`h-0.5 w-6 bg-current transition-all duration-300 ${
              menuOpen ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </nav>

      {/* Mobile dropdown */}

      {menuOpen && (
        <div className="modal-animation flex flex-col gap-6 px-6 pb-8 md:hidden">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="text-xl font-semibold"
            >
              {link.name}
            </a>
          ))}

          <button
            onClick={() => {
              setMenuOpen(false);
              onDashboard();
            }}
            className="rounded-full bg-[#500000] px-6 py-4 font-semibold text-white"
          >
            Officer Dashboard ↗
          </button>
        </div>
      )}
    </header>
  );
}