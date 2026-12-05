// The three home-screen logo options. Plain SVG strings so the same source
// feeds the app (picker previews) and scripts/generate-icons.mjs (PNG export).
// Full-bleed squares — iOS applies its own rounded mask.

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${body}</svg>`

export const LOGOS = [
  {
    id: 'dumbbell',
    name: 'The Dumbbell',
    description: 'Ivory dumbbell on burgundy — bold and instantly readable.',
    svg: svg(`
      <rect width="512" height="512" fill="#713F49"/>
      <g fill="#F8F5EF">
        <rect x="150" y="246" width="212" height="20" rx="10"/>
        <rect x="150" y="171" width="36" height="170" rx="14"/>
        <rect x="326" y="171" width="36" height="170" rx="14"/>
        <rect x="108" y="201" width="30" height="110" rx="12"/>
        <rect x="374" y="201" width="30" height="110" rx="12"/>
      </g>`),
  },
  {
    id: 'ascent',
    name: 'The Ascent',
    description: 'Rising bars on ivory — progress, one session at a time.',
    svg: svg(`
      <rect width="512" height="512" fill="#F8F5EF"/>
      <rect x="129" y="282" width="44" height="90" rx="22" fill="#D2BDBD"/>
      <rect x="199" y="232" width="44" height="140" rx="22" fill="#B88A92"/>
      <rect x="269" y="182" width="44" height="190" rx="22" fill="#94606B"/>
      <rect x="339" y="122" width="44" height="250" rx="22" fill="#713F49"/>`),
  },
  {
    id: 'plate',
    name: 'The Plate',
    description: 'A cream weight plate on espresso — quiet and elevated.',
    svg: svg(`
      <rect width="512" height="512" fill="#49382E"/>
      <circle cx="256" cy="256" r="148" fill="none" stroke="#EBE2D5" stroke-width="44"/>
      <circle cx="256" cy="256" r="98" fill="none" stroke="#EBE2D5" stroke-opacity="0.35" stroke-width="4"/>
      <circle cx="256" cy="256" r="44" fill="#D2BDBD"/>
      <circle cx="256" cy="256" r="16" fill="#49382E"/>`),
  },
]

export const getLogo = (id) => LOGOS.find((l) => l.id === id) ?? LOGOS[0]
