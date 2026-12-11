import * as React from "react"
import { StaticImage } from "gatsby-plugin-image"
import { useI18next } from "gatsby-plugin-react-i18next"
import { Link } from "./lang"
import { expositionDates } from "../club"
import { LANGS, LANG_NAMES, Lang, asLang } from "../i18n"
import { useExposition } from "./use_exposition"
import * as styles from "./header.module.css"

type NavItem = { label: string; to: string; sections: string[] }

// `sections` lists the path prefixes that belong to an item: articles live under /article/ but
// are reached from the galleries, so that item stays highlighted there too.
const NAV: NavItem[] = [
  { label: "home", to: "/", sections: [] },
  { label: "club", to: "/le_club/", sections: ["/le_club/"] },
  { label: "meetings", to: "/reunions/", sections: ["/reunions/"] },
  { label: "galleries", to: "/galeries/", sections: ["/galeries/", "/article/"] },
  { label: "exhibitions", to: "/expositions/", sections: ["/expositions/", "/exposition/"] },
  { label: "contact", to: "/contact/", sections: ["/contact/", "/message_envoye/"] },
]

const EXPO_PATH = "/notre_exposition/"

// `path` is the visited path without its language.
const isActive = (item: NavItem, path: string) =>
  item.to === "/" ? path === "/" : item.sections.some((prefix) => path.startsWith(prefix))

const MENU_ID = "menu-principal-mobile"

const Header: React.FC<{ pathname: string }> = ({ pathname }) => {
  const { t, language, originalPath } = useI18next()
  const lang = asLang(language)
  const other: Lang = lang === "fr" ? "en" : "fr"
  const { expo, upcoming } = useExposition(lang)
  const path = originalPath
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
    isActive(item, path) ? `${base} ${styles.active}` : base
  const expoActive = path.startsWith(EXPO_PATH)

  return (
    <header className={styles.header}>
      <div className={styles.barRow}>
        <div className={styles.bar}>
          <Link to="/" className={styles.brand}>
            <StaticImage
              src="../../resources/images/logo-club-clair.png"
              alt={t("logoAlt")}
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

          <nav className={styles.nav} aria-label={t("nav.label")}>
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className={linkClass(item, styles.navLink)}>
                {t(`nav.${item.label}`)}
              </Link>
            ))}
            {expo && upcoming && (
              <Link to={EXPO_PATH} className={expoActive ? `${styles.expo} ${styles.expoActive}` : styles.expo}>
                {expo.name}
              </Link>
            )}
            {/* A Link with `language` also saves the choice, which unprefixed pages then redirect to. */}
            <span className={styles.langSwitch} role="group" aria-label={t("langSwitch.label")}>
              {LANGS.map((code) => (
                <Link
                  key={code}
                  to={originalPath}
                  language={code}
                  hrefLang={code}
                  lang={code}
                  aria-label={LANG_NAMES[code]}
                  aria-current={code === lang ? "true" : undefined}
                  className={code === lang ? `${styles.langOption} ${styles.langCurrent}` : styles.langOption}
                >
                  {code.toUpperCase()}
                </Link>
              ))}
            </span>
          </nav>

          {/* Below the full menu width the switch moves next to the burger, so it stays one tap away. */}
          <Link
            to={originalPath}
            language={other}
            hrefLang={other}
            lang={other}
            aria-label={t("langSwitch.other")}
            className={styles.langButton}
          >
            {other.toUpperCase()}
          </Link>

          <button
            ref={burgerRef}
            type="button"
            className={styles.burger}
            aria-expanded={open}
            aria-controls={MENU_ID}
            aria-label={open ? t("nav.close") : t("nav.open")}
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
          <nav id={MENU_ID} className={styles.panel} aria-label={t("nav.label")}>
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className={linkClass(item, styles.panelLink)}>
                {t(`nav.${item.label}`)}
              </Link>
            ))}
            {expo && upcoming && (
              <Link to={EXPO_PATH} className={styles.panelExpo}>
                {expo.name} · {expositionDates(expo, lang)}
              </Link>
            )}
          </nav>
        </>
      )}
    </header>
  )
}

export default Header
