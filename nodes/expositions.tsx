import { resolve } from 'path';
import { fetchTranslations, requireSlug } from './articles';

export const createExpositions = async ({createPage, graphql}) => {
    const allStrapiExposition: {
        errors?: any;
        data?: { allMdx: { nodes: [] } };
      } = await graphql(`
    query {
        allStrapiExposition {
            nodes {
                titre
                isoDate: date
                documentId
                slug
                lieu
                organisateur
                content {
                    data {
                        childMarkdownRemark {
                            rawMarkdownBody
                        }
                    }
                    medias {
                        src
                        localFile {
                            childImageSharp {
                                thumb: gatsbyImageData(
                                    width: 270
                                    height: 270
                                )
                                full: gatsbyImageData(
                                    layout: FULL_WIDTH
                                )
                            }
                        }
                        url
                        alternativeText
                    }
                }
                couverture {
                    localFile {
                        childImageSharp {
                            gatsbyImageData(
                                width: 270
                                transformOptions: {
                                    fit: OUTSIDE
                                }
                                placeholder: NONE
                            )
                            resize(width: 1200) {
                                src
                            }
                        }
                    }
                }
            }
        }
    }
    `);

    const postTemplate = resolve(__dirname, '..', 'src/templates/exposition.tsx');

    const translationOf = await fetchTranslations(graphql, 'exposition');

    allStrapiExposition.data?.allStrapiExposition.nodes.forEach(node => {
        const path = `/exposition/${requireSlug('exposition', node)}/`;
        createPage({
            path: path,
            component: postTemplate,
            context: {
                ...node,
                translation: translationOf(node.documentId),
                breadcrumb: [{key: 'exhibitions.title', url: '/expositions/'}, {title: node.titre, url: path}]
            }
        });
    });

    createPage({
        path: '/expositions/',
        component: resolve(__dirname, '..', 'src/templates/expositions.tsx'),
    });
}