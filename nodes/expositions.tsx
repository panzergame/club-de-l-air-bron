import { resolve } from 'path';
import { requireSlug } from './articles';

export const createExpositions = async ({createPage, graphql}) => {
    const allStrapiExposition: {
        errors?: any;
        data?: { allMdx: { nodes: [] } };
      } = await graphql(`
    query {
        allStrapiExposition {
            nodes {
                titre
                date(formatString: "DD MMMM, YYYY",  locale:"fr")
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

    allStrapiExposition.data?.allStrapiExposition.nodes.forEach(node => {
        const path = `/exposition/${requireSlug('exposition', node)}/`;
        createPage({
            path: path,
            component: postTemplate, //`${postTemplate}?__contentFilePath=${node.internal.contentFilePath}`,
            context: {
                ...node,
                breadcrumb: [{title: 'Expositions', url: '/expositions/'}, {title: node.titre, url: path}]
            }
          });    
    });

    const expositionSummary = allStrapiExposition.data?.allStrapiExposition.nodes.map(node =>
        {
            return {
                slug: requireSlug('exposition', node),
                title: node.titre,
                image: node.couverture[0].localFile.childImageSharp.gatsbyImageData
            }
        })

    createPage({
        path: '/expositions',
        component: resolve(__dirname, '..', 'src/templates/expositions.tsx'),
        context: {expositions: expositionSummary}
      }); 
}