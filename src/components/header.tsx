import * as React from "react"
import { Link } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"
import { expositionDates, expositionTitle } from "../club"
import { useExpositionUpcoming } from "./use_exposition_upcoming"
import * as styles from "./header.module.css"

type NavItem = { label: string; to: string; sections: string[] }

// `sections` lists the path prefixes that belong to an item: articles live under /article/ but
// are reached from the galleries, so that item stays highlighted there too.
const NAV: NavItem[] = [
  { label: "Accueil", to: "/", sections: [] },
  { label: "Le club", to: "/le_club/", sections: ["/le_club/"] },
  { label: "Réunions", to: "/reunions/", sections: ["/reunions/"] },
  { label: "Galeries", to: "/galeries/", sections: ["/galeries/", "/article/"] },
  { label: "Expositions", to: "/expositions/", sections: ["/expositions/", "/exposition/"] },
  { label: "Contact", to: "/contact/", sections: ["/contact/", "/message_envoye/"] },
]

const EXPO_PATH = "/notre_exposition/"

const isActive = (item: NavItem, pathname: string) =>
  item.to === "/" ? pathname === "/" : item.sections.some((prefix) => pathname.startsWith(prefix))

const MENU_ID = "menu-principal-mobile"

const Header: React.FC<{ pathname: string }> = ({ pathname }) => {
  const expoUpcoming = useExpositionUpcoming()
  const [open, setOpen] = React.useState(false)
  const burgerRef = React.useRef<HTMLButtonElement>(null)

  // The header stays mounted across pages (wrapPageElement), so a link followed from the menu
  // must close it explicitly.
  React.useEffect(() => {
    setOpen(false)
  }, [pathname])

  React.useEffect(() => {
    if (!open) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        burgerRef.current?.focus()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  const linkClass = (item: NavItem, base: string) =>
    isActive(item, pathname) ? `${base} ${styles.active}` : base
  const expoActive = pathname.startsWith(EXPO_PATH)

  return (
    <header className={styles.header}>
      <div className={styles.barRow}>
        <div className={styles.bar}>
          <Link to="/" className={styles.brand}>
            <StaticImage
              src="../../resources/images/logo-club-clair.png"
              alt="Logo du Club de l'air Lyon-Bron"
              className={styles.logo}
              height={48}
              loading="eager"
              placeholder="none"
              layout="constrained"
            />
            <span className={styles.name}>
              <span>Club de l'air</span> <span className={styles.nameCity}>Lyon-Bron</span>
            </span>
          </Link>

          <nav className={styles.nav} aria-label="Menu principal">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className={linkClass(item, styles.navLink)}>
                {item.label}
              </Link>
            ))}
            {expoUpcoming && (
              <Link to={EXPO_PATH} className={expoActive ? `${styles.expo} ${styles.expoActive}` : styles.expo}>
                {expositionTitle()}
              </Link>
            )}
          </nav>

          <button
            ref={burgerRef}
            type="button"
            className={styles.burger}
            aria-expanded={open}
            aria-controls={MENU_ID}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen(!open)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <>
          <div className={styles.backdrop} aria-hidden="true" onClick={() => setOpen(false)} />
          <nav id={MENU_ID} className={styles.panel} aria-label="Menu principal">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className={linkClass(item, styles.panelLink)}>
                {item.label}
              </Link>
            ))}
            {expoUpcoming && (
              <Link to={EXPO_PATH} className={styles.panelExpo}>
                {expositionTitle()} · {expositionDates()}
              </Link>
            )}
          </nav>
        </>
      )}
    </header>
  )
}

export default Header
