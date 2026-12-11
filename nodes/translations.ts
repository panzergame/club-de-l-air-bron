import type { SourceNodesArgs } from 'gatsby';

// gatsby-source-strapi keys its nodes by documentId, which every locale of a Strapi 5 document
// shares, so it can only fetch one locale. The English localizations are fetched here instead,
// into StrapiTranslation nodes that carry only the texts that differ from the French entry.

const LOCALE = 'en';
const PAGE_SIZE = 100;

const SOURCES = [
    { kind: 'article', path: 'articles', single: false },
    { kind: 'exposition', path: 'expositions', single: false },
    { kind: 'notre-exposition', path: 'notre-exposition', single: true, populate: 'tarifs' },
];

export const translationTypes = `
    type StrapiTranslation implements Node @dontInfer {
        kind: String!
        translatedId: String!
        titre: String!
        content: String
        activites: String
        tarifs: [StrapiTranslationTarif!]
    }
    type StrapiTranslationTarif {
        nom: String!
        prix: Float!
    }
`;

type Entry = {
    documentId: string;
    locale: string | null;
    titre: string;
    content?: string;
    activites?: string;
    tarifs?: { nom: string; prix: number | string }[];
};

const fetchJson = async (path: string, params: URLSearchParams) => {
    const response = await fetch(`${process.env.STRAPI_API_URL}/api/${path}?${params}`, {
        headers: { Authorization: `Bearer ${process.env.STRAPI_TOKEN}` },
    });
    // A single type with no English localization yet answers 404.
    if (response.status === 404) {
        return null;
    }
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
};

const fetchEntries = async ({ path, single, populate }: (typeof SOURCES)[number]): Promise<Entry[]> => {
    const params = new URLSearchParams({ locale: LOCALE });
    if (populate) {
        params.set(`populate[${populate}]`, 'true');
    }
    if (single) {
        const json = await fetchJson(path, params);
        return json?.data ? [json.data] : [];
    }
    const entries: Entry[] = [];
    for (let page = 1, pageCount = 1; page <= pageCount; page++) {
        params.set('pagination[page]', String(page));
        params.set('pagination[pageSize]', String(PAGE_SIZE));
        const json = await fetchJson(path, params);
        entries.push(...(json?.data ?? []));
        pageCount = json?.meta?.pagination?.pageCount ?? 1;
    }
    return entries;
};

export const sourceTranslations = async ({ actions, createNodeId, createContentDigest, reporter }: SourceNodesArgs) => {
    for (const source of SOURCES) {
        let entries: Entry[];
        try {
            entries = await fetchEntries(source);
        } catch (error) {
            // English pages then show the French text with their "only in French" notice.
            reporter.warn(`English ${source.kind} translations not fetched: ${error}`);
            continue;
        }
        // A type not yet localized in Strapi ignores the locale and answers in French.
        for (const entry of entries.filter((e) => e.locale === LOCALE)) {
            actions.createNode({
                id: createNodeId(`strapi-translation-${source.kind}-${entry.documentId}`),
                kind: source.kind,
                translatedId: entry.documentId,
                titre: entry.titre,
                content: entry.content ?? null,
                activites: entry.activites ?? null,
                tarifs: entry.tarifs?.map(({ nom, prix }) => ({ nom, prix: Number(prix) })) ?? null,
                internal: { type: 'StrapiTranslation', contentDigest: createContentDigest(entry) },
            });
        }
    }
};
