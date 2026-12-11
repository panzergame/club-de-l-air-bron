// Gatsby's webpack config turns imported images into their public URL.
declare module "*.jpg" {
  const url: string
  export default url
}
declare module "*.png" {
  const url: string
  export default url
}
declare module "*.module.css" {
  const classes: { readonly [className: string]: string }
  export = classes
}
