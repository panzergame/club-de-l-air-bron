import i18next, { TFunction } from "i18next"
import { DEFAULT_LANG } from "../i18n"

export type LocalesData = { locales: { edges: { node: { ns: string; data: string; language: string } }[] } }

// Head components are rendered outside the plugin's I18nextProvider, so they translate with
// the strings their page query loaded.
export const headT = (data: LocalesData): TFunction => {
  const nodes = data.locales.edges.map((edge) => edge.node)
  const language = nodes[0]?.language ?? DEFAULT_LANG
  const instance = i18next.createInstance()
  instance.init({
    lng: language,
    resources: { [language]: Object.fromEntries(nodes.map((node) => [node.ns, JSON.parse(node.data)])) },
    initImmediate: false,
    returnNull: false,
    interpolation: { escapeValue: false },
  })
  return instance.t
}
