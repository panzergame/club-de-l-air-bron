// Single source for facts shown on pages and repeated in their schema.org data, so the
// two cannot drift apart.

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

export const clubJsonLd = (siteUrl: string, logoUrl: string) => ({
  "@type": "SportsClub",
  "@id": `${siteUrl}/#club`,
  name: "Club de l'air Lyon-Bron",
  url: `${siteUrl}/`,
  logo: logoUrl,
  description: "Club de maquettisme et d'aviation de la région lyonnaise, créé en 1968 et installé à Bron depuis 1972.",
  foundingDate: "1968",
  email: "contact@clubdelair.fr",
  ...placeJsonLd(MEETING_PLACE),
  sameAs: [FACEBOOK_URL],
})

// Update these for each edition of the Bron show: the page text and the Event data follow.
export const EXPOSITION = {
  name: "Exposition de maquettes du Club de l'air Lyon-Bron 2026",
  days: [
    { start: "2026-03-07T10:00:00+01:00", end: "2026-03-07T18:30:00+01:00" },
    { start: "2026-03-08T09:00:00+01:00", end: "2026-03-08T17:00:00+01:00" },
  ],
  activities: "Exposition, commerçants, concours (inscription sur place), buvettes",
  venue: {
    name: "Espace Albert Camus",
    streetAddress: "1 Rue Maryse Bastié",
    postalCode: "69500",
    addressLocality: "Bron",
    latitude: 45.727393,
    longitude: 4.9199,
  },
  prices: [
    { name: "Adulte", price: 5 },
    { name: "Moins de 16 ans", price: 0 },
  ],
}

const PARIS = { timeZone: "Europe/Paris" } as const

const formatHour = (iso: string) => {
  const [h, m] = new Date(iso).toLocaleTimeString("fr-FR", { ...PARIS, hour: "2-digit", minute: "2-digit" }).split(":")
  return `${Number(h)}h${m === "00" ? "" : m}`
}

const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { ...PARIS, weekday: "long", day: "numeric", month: "long" })

const expositionEnd = () => new Date(EXPOSITION.days[EXPOSITION.days.length - 1].end)

// Pages show the show only until it ends: past that, the data is last year's until someone updates it.
export const isExpositionUpcoming = (now: Date) => now < expositionEnd()

// e.g. "Expo Bron 2026"
export const expositionTitle = () =>
  `Expo ${EXPOSITION.venue.addressLocality} ${new Date(EXPOSITION.days[0].start).toLocaleDateString("fr-FR", { ...PARIS, year: "numeric" })}`

const dayParts = (iso: string) => ({
  day: new Date(iso).toLocaleDateString("fr-FR", { ...PARIS, day: "numeric" }),
  month: new Date(iso).toLocaleDateString("fr-FR", { ...PARIS, month: "long" }),
})

// e.g. "7–8 mars", or "28 février – 1 mars" across months
export const expositionDates = () => {
  const first = dayParts(EXPOSITION.days[0].start)
  const last = dayParts(EXPOSITION.days[EXPOSITION.days.length - 1].start)
  if (first.day === last.day && first.month === last.month) {
    return `${first.day} ${first.month}`
  }
  return first.month === last.month
    ? `${first.day}–${last.day} ${first.month}`
    : `${first.day} ${first.month} – ${last.day} ${last.month}`
}

// e.g. "Samedi 7 mars de 10h à 18h30 et dimanche 8 mars de 9h à 17h"
export const expositionSchedule = () => {
  const text = EXPOSITION.days.map((d) => `${formatDay(d.start)} de ${formatHour(d.start)} à ${formatHour(d.end)}`).join(" et ")
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const expositionPriceText = () =>
  EXPOSITION.prices.map((p) => (p.price === 0 ? `gratuit pour les ${p.name.toLowerCase()}` : `${p.name} ${p.price}€`)).join(", ")

export const expositionJsonLd = (siteUrl: string, imageUrl: string) => ({
  "@type": "Event",
  name: EXPOSITION.name,
  description: `${EXPOSITION.activities}. ${expositionSchedule()}.`,
  startDate: EXPOSITION.days[0].start,
  endDate: EXPOSITION.days[EXPOSITION.days.length - 1].end,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  image: [imageUrl],
  url: `${siteUrl}/notre_exposition/`,
  location: {
    "@type": "Place",
    name: EXPOSITION.venue.name,
    ...placeJsonLd(EXPOSITION.venue),
  },
  offers: EXPOSITION.prices.map((p) => ({
    "@type": "Offer",
    name: p.name,
    price: p.price,
    priceCurrency: "EUR",
    availability: "https://schema.org/InStock",
    url: `${siteUrl}/notre_exposition/`,
  })),
  organizer: { "@type": "SportsClub", name: "Club de l'air Lyon-Bron", url: `${siteUrl}/` },
})
