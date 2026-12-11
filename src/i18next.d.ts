import "i18next"

// Matches `returnNull: false` in the plugin options and headT: a missing key renders the key,
// never null, so `t` can be typed as returning strings.
declare module "i18next" {
  interface CustomTypeOptions {
    returnNull: false
  }
}
