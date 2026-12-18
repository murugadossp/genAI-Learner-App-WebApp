import Link from "next/link";
import { ThemeToggle } from "../components/ThemeToggle";
import { AuthButton } from "./AuthButton";
import { MobileNav, type NavLink } from "./MobileNav";
import { QuickJump } from "./QuickJump";
import { quickJumpItems } from "./searchIndex";
// /studio is a design preview and is not served in production.
const production =
  process.env.VERCEL_ENV === "production" ||
  process.env.APP_ENV === "production";
const navLinks: NavLink[] = production
  ? [
      { href: "/course/chapter-1", label: "AI foundations" },
      { href: "/course", label: "How language models work" },
    ]
  : [
      { href: "/studio", label: "Explore" },
      { href: "/studio#catalog", label: "Learning paths" },
    ];
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Link className="skip" href="#main">
        Skip to content
      </Link>
      <header>
        <Link className="brand" href="/">
          Gen<span>Primer</span>
        </Link>
        <nav aria-label="Main">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <QuickJump items={quickJumpItems} />
          <ThemeToggle />
          {!production && (
            <Link className="button small" href="/studio">
              Enter the studio <span aria-hidden="true">↗</span>
            </Link>
          )}
          <MobileNav links={navLinks} />
          <AuthButton />
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <Link className="brand" href="/">
          Gen<span>Primer</span>
        </Link>
        <span>Build understanding. Then build something.</span>
        <span className="demo-label">INTERACTIVE DESIGN PREVIEW</span>
      </footer>
    </>
  );
}
