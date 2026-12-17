// Single source for facts shown on pages and repeated in their schema.org data, so the
// two cannot drift apart.

import { INTL_LOCALE, Lang } from "./i18n"

export const FACEBOOK_URL = "https://www.facebook.com/p/Club-de-lair-Lyon-Bron-100064557737513/?locale=fr_FR"

export const MEETING_PLACE = {
  streetAddress: "18 rue de la Pagère",
  postalCode: "69500",
  addressLocality: "Bron",
  latitude: 45.7473954,
  longitude: 4.9148733,
}

type Place = {
  streetAddress: string
  postalCode: string
  addressLocality: string
  latitude: number
  longitude: number
}

// e.g. "18 rue de la Pagère, 69500 Bron"
export const formatAddress = (place: Place) => `${place.streetAddress}, ${place.postalCode} ${place.addressLocality}`

const placeJsonLd = (place: Place) => ({
  address: {
    "@type": "PostalAddress",
    streetAddress: place.streetAddress,
    postalCode: place.postalCode,
    addressLocality: place.addressLocality,
    addressCountry: "FR",
  },
  geo: { "@type": "GeoCoordinates", latitude: place.latitude, longitude: place.longitude },
})

export const clubJsonLd = (siteUrl: string, logoUrl: string, description: string) => ({
  "@type": "SportsClub",
  "@id": `${siteUrl}/#club`,
  name: "Club de l'air Lyon-Bron",
  url: `${siteUrl}/`,
  logo: logoUrl,
  description,
  foundingDate: "1968",
  email: "contact@clubdelair.fr",
  ...placeJsonLd(MEETING_PLACE),
  sameAs: [FACEBOOK_URL],
})

export type Exposition = {
  name: string
  days: { start: string; end: string }[]
  activities: string
  venue: Place & { name: string }
  prices: { name: string; price: number }[]
}

// Shape of the "Notre exposition" single type in Strapi, as the site queries it.
export type StrapiExposition = {
  titre: string
  activites: string
  jours: { debut: string; fin: string }[]
  lieu: { nom: string; adresse: string; codePostal: string; ville: string; latitude: number; longitude: number }
  tarifs: { nom: string; prix: number }[]
}

// The English localization of "Notre exposition", as entered in Strapi: only the texts
// differ, everything else is shared with the French entry.
export type ExpositionTranslation = {
  titre: string
  activites: string | null
  tarifs: { nom: string; prix: number }[] | null
}

// A price added in French only would otherwise be missing from the English page.
const hasAllPrices = (node: StrapiExposition, translation?: ExpositionTranslation) =>
  (translation?.tarifs?.length ?? 0) >= node.tarifs.length

// False as soon as one text falls back to French in toExposition.
export const isFullyTranslated = (node: StrapiExposition, translation?: ExpositionTranslation) =>
  Boolean(translation?.titre && translation.activites) && hasAllPrices(node, translation)

// Days are sorted because editors may enter them in any order, and the first and last ones
// give the show's dates and its end.
export const toExposition = (node: StrapiExposition, translation?: ExpositionTranslation): Exposition => ({
  name: translation?.titre || node.titre,
  days: node.jours.map((jour) => ({ start: jour.debut, end: jour.fin })).sort((a, b) => a.start.localeCompare(b.start)),
  activities: translation?.activites || node.activites,
  venue: {
    name: node.lieu.nom,
    streetAddress: node.lieu.adresse,
    postalCode: node.lieu.codePostal,
    addressLocality: node.lieu.ville,
    latitude: node.lieu.latitude,
    longitude: node.lieu.longitude,
  },
  prices: ((hasAllPrices(node, translation) && translation?.tarifs) || node.tarifs).map((tarif) => ({ name: tarif.nom, price: tarif.prix })),
})

const PARIS = { timeZone: "Europe/Paris" } as const

// e.g. "18h30" / "6:30 pm", minutes left out on the hour
const formatHour = (iso: string, lang: Lang) => {
  const [h, m] = new Date(iso).toLocaleTimeString("fr-FR", { ...PARIS, hour: "2-digit", minute: "2-digit" }).split(":").map(Number)
  const minutes = String(m).padStart(2, "0")
  if (lang === "fr") {
    return `${h}h${m === 0 ? "" : minutes}`
  }
  return `${h % 12 || 12}${m === 0 ? "" : `:${minutes}`} ${h < 12 ? "am" : "pm"}`
}

const formatDay = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(INTL_LOCALE[lang], { ...PARIS, weekday: "long", day: "numeric", month: "long" })

const expositionEnd = (expo: Exposition) => new Date(expo.days[expo.days.length - 1].end)

// Pages show the show only until it ends: past that, the data is last year's until someone updates it.
export const isExpositionUpcoming = (expo: Exposition, now: Date) => now < expositionEnd(expo)

const dayParts = (iso: string, lang: Lang) => ({
  day: new Date(iso).toLocaleDateString(INTL_LOCALE[lang], { ...PARIS, day: "numeric" }),
  month: new Date(iso).toLocaleDateString(INTL_LOCALE[lang], { ...PARIS, month: "long" }),
})

// e.g. "7–8 mars", or "28 février – 1 mars" across months
export const expositionDates = (expo: Exposition, lang: Lang) => {
  const first = dayParts(expo.days[0].start, lang)
  const last = dayParts(expo.days[expo.days.length - 1].start, lang)
  if (first.day === last.day && first.month === last.month) {
    return `${first.day} ${first.month}`
  }
  return first.month === last.month
    ? `${first.day}–${last.day} ${first.month}`
    : `${first.day} ${first.month} – ${last.day} ${last.month}`
}

const SCHEDULE_WORDS = {
  fr: { from: "de", to: "à", and: " et " },
  en: { from: "from", to: "to", and: " and " },
}

// e.g. "Samedi 7 mars de 10h à 18h30 et dimanche 8 mars de 9h à 17h"
// or "Saturday 7 March from 10 am to 6:30 pm and Sunday 8 March from 9 am to 5 pm"
export const expositionSchedule = (expo: Exposition, lang: Lang) => {
  const w = SCHEDULE_WORDS[lang]
  const text = expo.days
    .map((d) => `${formatDay(d.start, lang)} ${w.from} ${formatHour(d.start, lang)} ${w.to} ${formatHour(d.end, lang)}`)
    .join(w.and)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const expositionPriceText = (expo: Exposition, lang: Lang) =>
  expo.prices
    .map((p) => {
      if (p.price === 0) {
        return `${lang === "fr" ? "gratuit pour les" : "free for"} ${p.name.toLowerCase()}`
      }
      return lang === "fr" ? `${p.name} ${p.price}€` : `${p.name} €${p.price}`
    })
    .join(", ")

// `url` is the page's absolute address, in the language of `expo`.
export const expositionJsonLd = (expo: Exposition, lang: Lang, siteUrl: string, url: string, imageUrl: string) => ({
  "@type": "Event",
  name: expo.name,
  description: `${expo.activities}. ${expositionSchedule(expo, lang)}.`,
  inLanguage: lang,
  startDate: expo.days[0].start,
  endDate: expo.days[expo.days.length - 1].end,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  image: [imageUrl],
  url,
  location: {
    "@type": "Place",
    name: expo.venue.name,
    ...placeJsonLd(expo.venue),
  },
  offers: expo.prices.map((p) => ({
    "@type": "Offer",
    name: p.name,
    price: p.price,
    priceCurrency: "EUR",
    availability: "https://schema.org/InStock",
    url,
  })),
  organizer: { "@type": "SportsClub", name: "Club de l'air Lyon-Bron", url: `${siteUrl}/` },
})
