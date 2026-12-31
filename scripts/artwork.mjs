import { execFileSync } from 'node:child_process'
import { copyFileSync, readFileSync } from 'node:fs'

const ui = 'public/assets/ui/'
copyFileSync('brand/logo.svg', ui + 'logo.svg')
for (const [name, size] of Object.entries({
  'favicon-32': 32,
  'apple-touch-icon': 180,
  'icon-192': 192,
  'icon-512': 512,
})) {
  execFileSync('rsvg-convert', ['-w', String(size), '-o', ui + name + '.png', 'brand/mark.svg'])
}
execFileSync('magick', ['png:-', '-quality', '98', ui + 'logo.webp'], {
  input: execFileSync('rsvg-convert', ['-w', '1440', 'brand/logo.svg']),
})

// Build the press image entirely from the two local brand vectors.
function art(name) {
  return readFileSync('brand/' + name + '.svg', 'utf8')
    .split('>\n')
    .slice(1)
    .join('>\n')
    .split('</svg>')[0]
}
const card = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f6f6f4"/>
<g transform="translate(640,52) scale(1.02)">${art('mark')}</g>
<g transform="translate(64,171) scale(1.68)">${art('logo')}</g>
<text x="104" y="401" font-family="sans-serif" font-size="40" font-weight="bold" fill="#151515">Fly the ink-drawn skies.</text>
</svg>`
const png = execFileSync('rsvg-convert', ['-w', '1200'], { input: card })
execFileSync('magick', ['png:-', '-quality', '91', 'public/assets/img/og-image.jpg'], { input: png })
