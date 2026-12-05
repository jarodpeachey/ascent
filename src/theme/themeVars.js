// Turns theme.config.json into CSS custom properties.
// Shared by the app (runtime) and the local theme dashboard (live preview).

const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())

export function colorVars(colors) {
  return Object.fromEntries(Object.entries(colors).map(([k, v]) => [`--c-${kebab(k)}`, v]))
}

export function baseVars(theme) {
  const { fonts, spacing, radius, borders } = theme
  const px = (n) => `${n}px`
  return {
    '--t-font-heading': `"${fonts.heading}", ui-sans-serif, system-ui, sans-serif`,
    '--t-font-body': `"${fonts.body}", ui-sans-serif, system-ui, sans-serif`,
    '--t-font-size': px(fonts.baseSize),
    '--t-eyebrow-tracking': fonts.eyebrowTracking,
    '--t-spacing': px(spacing.unit), // px per Tailwind spacing step: p-4 = 4 × unit
    '--t-screen-pad': px(spacing.screenPadding),
    '--t-control': px(spacing.controlHeight),
    '--t-control-sm': px(spacing.controlHeightSm),
    '--t-radius-sm': px(radius.sm),
    '--t-radius-md': px(radius.md),
    '--t-radius-lg': px(radius.lg),
    '--t-radius-full': px(radius.full),
    '--t-border': px(borders.width),
  }
}

export function shadowVars(theme, mode) {
  const s = theme.shadows
  return mode === 'dark'
    ? { '--t-shadow-card': s.darkCard, '--t-shadow-raised': s.darkRaised }
    : { '--t-shadow-card': s.card, '--t-shadow-raised': s.raised }
}

export function themeCss(theme) {
  const block = (sel, vars) =>
    `${sel}{${Object.entries(vars).map(([k, v]) => `${k}:${v};`).join('')}}`
  return [
    block(':root', { ...baseVars(theme), ...colorVars(theme.colors.light), ...shadowVars(theme, 'light') }),
    block(':root.dark', { ...colorVars(theme.colors.dark), ...shadowVars(theme, 'dark') }),
  ].join('\n')
}

export function googleFontsUrl(theme) {
  const w = theme.fonts.weights.join(';')
  const fams = [...new Set([theme.fonts.heading, theme.fonts.body])]
    .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@${w}`)
    .join('&')
  return `https://fonts.googleapis.com/css2?${fams}&display=swap`
}

// Injects/updates the <style> + font <link> in a document.
export function applyTheme(theme, doc = document) {
  let style = doc.getElementById('theme-vars')
  if (!style) {
    style = doc.createElement('style')
    style.id = 'theme-vars'
    doc.head.appendChild(style)
  }
  style.textContent = themeCss(theme)

  let link = doc.getElementById('theme-fonts')
  if (!link) {
    link = doc.createElement('link')
    link.id = 'theme-fonts'
    link.rel = 'stylesheet'
    doc.head.appendChild(link)
  }
  const href = googleFontsUrl(theme)
  if (link.href !== href) link.href = href
}
