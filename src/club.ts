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

// Days are sorted because editors may enter them in any order, and the first and last ones
// give the show's dates and its end.
export const toExposition = (node: StrapiExposition): Exposition => ({
  name: node.titre,
  days: node.jours.map((jour) => ({ start: jour.debut, end: jour.fin })).sort((a, b) => a.start.localeCompare(b.start)),
  activities: node.activites,
  venue: {
    name: node.lieu.nom,
    streetAddress: node.lieu.adresse,
    postalCode: node.lieu.codePostal,
    addressLocality: node.lieu.ville,
    latitude: node.lieu.latitude,
    longitude: node.lieu.longitude,
  },
  prices: node.tarifs.map((tarif) => ({ name: tarif.nom, price: tarif.prix })),
})

const PARIS = { timeZone: "Europe/Paris" } as const

const formatHour = (iso: string) => {
  const [h, m] = new Date(iso).toLocaleTimeString("fr-FR", { ...PARIS, hour: "2-digit", minute: "2-digit" }).split(":")
  return `${Number(h)}h${m === "00" ? "" : m}`
}

const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { ...PARIS, weekday: "long", day: "numeric", month: "long" })

const expositionEnd = (expo: Exposition) => new Date(expo.days[expo.days.length - 1].end)

// Pages show the show only until it ends: past that, the data is last year's until someone updates it.
export const isExpositionUpcoming = (expo: Exposition, now: Date) => now < expositionEnd(expo)

const dayParts = (iso: string) => ({
  day: new Date(iso).toLocaleDateString("fr-FR", { ...PARIS, day: "numeric" }),
  month: new Date(iso).toLocaleDateString("fr-FR", { ...PARIS, month: "long" }),
})

// e.g. "7–8 mars", or "28 février – 1 mars" across months
export const expositionDates = (expo: Exposition) => {
  const first = dayParts(expo.days[0].start)
  const last = dayParts(expo.days[expo.days.length - 1].start)
  if (first.day === last.day && first.month === last.month) {
    return `${first.day} ${first.month}`
  }
  return first.month === last.month
    ? `${first.day}–${last.day} ${first.month}`
    : `${first.day} ${first.month} – ${last.day} ${last.month}`
}

// e.g. "Samedi 7 mars de 10h à 18h30 et dimanche 8 mars de 9h à 17h"
export const expositionSchedule = (expo: Exposition) => {
  const text = expo.days.map((d) => `${formatDay(d.start)} de ${formatHour(d.start)} à ${formatHour(d.end)}`).join(" et ")
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const expositionPriceText = (expo: Exposition) =>
  expo.prices.map((p) => (p.price === 0 ? `gratuit pour les ${p.name.toLowerCase()}` : `${p.name} ${p.price}€`)).join(", ")

export const expositionJsonLd = (expo: Exposition, siteUrl: string, imageUrl: string) => ({
  "@type": "Event",
  name: expo.name,
  description: `${expo.activities}. ${expositionSchedule(expo)}.`,
  startDate: expo.days[0].start,
  endDate: expo.days[expo.days.length - 1].end,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  image: [imageUrl],
  url: `${siteUrl}/notre_exposition/`,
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
    url: `${siteUrl}/notre_exposition/`,
  })),
  organizer: { "@type": "SportsClub", name: "Club de l'air Lyon-Bron", url: `${siteUrl}/` },
})
