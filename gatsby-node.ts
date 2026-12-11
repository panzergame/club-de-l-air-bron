import * as express from 'express';
import { createArticles } from "./nodes/articles";
import { createExpositions } from "./nodes/expositions";

export const onCreateDevServer = ({ app }) => {
   app.use("/admin", express.static("asset/admin"));
};

// Pages import CSS modules in different orders, so the shared chunk cannot honour every order and
// the build warns. Module classes are scoped and never set the same property as a global class on
// one element, so their order does not change the result.
export const onCreateWebpackConfig = ({ stage, actions, getConfig }) => {
    if (stage !== 'build-javascript' && stage !== 'develop') {
        return;
    }
    const config = getConfig();
    const miniCssExtract = config.plugins.find(plugin => plugin.constructor.name === 'MiniCssExtractPlugin');
    if (miniCssExtract) {
        miniCssExtract.options.ignoreOrder = true;
        actions.replaceWebpackConfig(config);
    }
};

export const createPages = async ({ actions, graphql }) => {
    const { createPage } = actions;

    await createArticles({createPage, graphql});
    await createExpositions({createPage, graphql});
}

