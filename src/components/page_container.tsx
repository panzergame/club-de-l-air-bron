import * as React from "react"
import { Container } from "react-bootstrap"

const PageContainer: React.FC<React.PropsWithChildren> = ({ children }) => (
  <Container className="py-4 py-md-5">{children}</Container>
)

export default PageContainer
