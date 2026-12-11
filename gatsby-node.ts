import * as express from 'express';
import type { GatsbyNode } from 'gatsby';
import { createArticles } from "./nodes/articles";
import { createExpositions } from "./nodes/expositions";
import { sourceTranslations, translationTypes } from "./nodes/translations";

export const onCreateDevServer = ({ app }) => {
   app.use("/admin", express.static("asset/admin"));
};

// Pages import CSS modules in different orders, so the shared chunk cannot honour every order and
// the build warns. Module classes are scoped and never set the same property as a global class on
// one element, so their order does not change the result.
export const onCreateWebpackConfig: GatsbyNode['onCreateWebpackConfig'] = ({ stage, actions, getConfig }) => {
    if (stage !== 'build-javascript' && stage !== 'develop') {
        return;
    }
    const config = getConfig();
    const miniCssExtract = config.plugins.find((plugin: object) => plugin.constructor.name === 'MiniCssExtractPlugin');
    if (miniCssExtract) {
        miniCssExtract.options.ignoreOrder = true;
        actions.replaceWebpackConfig(config);
    }
};

// "Notre exposition" may be unpublished between two editions; the source plugin then creates no
// node and no type, and the queries asking for it would fail the build. Declaring the types keeps
// them valid: the field is simply null.
export const createSchemaCustomization: GatsbyNode['createSchemaCustomization'] = ({ actions }) => {
    actions.createTypes(`
        type STRAPI_NOTRE_EXPOSITION implements Node {
            titre: String!
            activites: String!
            jours: [STRAPI__COMPONENT_EXPOSITION_JOUR!]! @link(from: "jours___NODE")
            lieu: STRAPI__COMPONENT_EXPOSITION_LIEU! @link(from: "lieu___NODE")
            tarifs: [STRAPI__COMPONENT_EXPOSITION_TARIF!]! @link(from: "tarifs___NODE")
            affiche: STRAPI_NOTRE_EXPOSITIONAffiche!
        }
        type STRAPI_NOTRE_EXPOSITIONAffiche {
            alternativeText: String
            localFile: File @link(from: "localFile___NODE")
        }
        type STRAPI__COMPONENT_EXPOSITION_JOUR implements Node {
            debut: Date! @dateformat
            fin: Date! @dateformat
        }
        type STRAPI__COMPONENT_EXPOSITION_LIEU implements Node {
            nom: String!
            adresse: String!
            codePostal: String!
            ville: String!
            latitude: Float!
            longitude: Float!
        }
        type STRAPI__COMPONENT_EXPOSITION_TARIF implements Node {
            nom: String!
            prix: Float!
        }
    `);
    actions.createTypes(translationTypes);
};

export const sourceNodes: GatsbyNode['sourceNodes'] = sourceTranslations;

export const createPages = async ({ actions, graphql }) => {
    const { createPage } = actions;

    await createArticles({createPage, graphql});
    await createExpositions({createPage, graphql});
}

