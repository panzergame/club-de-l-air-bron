import * as React from 'react';
import {Card} from "react-bootstrap"
import { Link } from 'gatsby'
import { getImage, GatsbyImage, ImageDataLike } from "gatsby-plugin-image"
import { card_footer } from './card.module.css'

type DomainCardProps = {
    domaine: { title: string, slug: string, image: ImageDataLike };
}

const DomainCard: React.FC = (props: DomainCardProps) => {
  const image = getImage(props.domaine.image)

  return (
    <Card as={Link} to={`/galeries/${props.domaine.slug}/`}>
      <GatsbyImage image={image} alt={props.domaine.title}/>
      <Card.ImgOverlay className='d-flex flex-column p-0'>
        <Card.Footer as="h3" className={`text-center py-2 mt-auto ${card_footer}`}>{props.domaine.title}</Card.Footer>
      </Card.ImgOverlay>
    </Card>
  )
}

export default DomainCard
