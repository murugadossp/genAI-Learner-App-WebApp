import Link from "next/link";
import { ThemeToggle } from "../components/ThemeToggle";
import { AuthButton } from "./AuthButton";
import { MobileNav, type NavLink } from "./MobileNav";
import { QuickJump } from "./QuickJump";
import { quickJumpItems } from "./searchIndex";
import { SignInDialog } from "./SignInDialog";
// /studio is a design preview and is not served in production.
const production =
  process.env.VERCEL_ENV === "production" ||
  process.env.APP_ENV === "production";
const navLinks: NavLink[] = [
  { href: "/", label: "Academy", active: true },
  { href: "https://quiz.genprimer.com", label: "Quizzes", external: true },
  {
    href: "https://www.genprimer.com/prompts",
    label: "Prompts",
    external: true,
  },
  {
    href: "https://www.genprimer.com/tools",
    label: "AI Tools",
    external: true,
  },
  {
    href: "https://www.genprimer.com/brief",
    label: "Daily Brief",
    external: true,
  },
  production
    ? { href: "/course/chapter-1", label: "Learning paths" }
    : { href: "/studio#catalog", label: "Learning paths" },
];
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Link className="skip" href="#main">
        Skip to content
      </Link>
      <header>
        <div className="brand-group">
          <a className="brand" href="https://www.genprimer.com">
            Gen<span>Primer</span>
          </a>
          <Link
            className="brand-pill"
            href="/"
            aria-label="GenPrimer Academy home"
          >
            Academy
          </Link>
        </div>
        <nav aria-label="Main">
          {navLinks.map((link) =>
            link.external ? (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={link.active ? "nav-active" : undefined}
                aria-current={link.active ? "page" : undefined}
              >
                {link.label}
              </Link>
            ),
          )}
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
      <SignInDialog />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <Link className="brand" href="/">
          Gen<span>Primer</span>
        </Link>
        <span>Build understanding. Then build something.</span>
      </footer>
    </>
  );
}
