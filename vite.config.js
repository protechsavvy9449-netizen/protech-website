// vite.config.js
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, transformWithOxc } from 'vite'
import react from '@vitejs/plugin-react'

const r = (p) => fileURLToPath(new URL(p, import.meta.url))

/**
 * Injects Organization + WebSite JSON-LD into index.html at build time,
 * sourced from src/config/contact.js and src/config/site.ts (the app's
 * single sources of truth for those values) rather than hardcoding a
 * second copy here. Runs through transformIndexHtml so the output is
 * static markup in the shipped index.html -- crawlers see it without
 * executing any JS, unlike Course/BreadcrumbList schema which is
 * necessarily React-rendered per-page.
 */
function organizationJsonLd() {
  return {
    name: 'organization-json-ld',
    async transformIndexHtml() {
      const contactSrc = readFileSync(r('./src/config/contact.js'), 'utf8')
      const { code: contactJs } = await transformWithOxc(contactSrc, 'contact.js', { sourcemap: false })
      const contactModUrl = 'data:text/javascript;base64,' + Buffer.from(contactJs).toString('base64')
      const { CONTACT_EMAIL, TRAINING_PHONE } = await import(contactModUrl)

      const siteSrc = readFileSync(r('./src/config/site.ts'), 'utf8')
      const { code: siteJs } = await transformWithOxc(siteSrc, 'site.ts', { sourcemap: false })
      const siteModUrl = 'data:text/javascript;base64,' + Buffer.from(siteJs).toString('base64')
      const { site } = await import(siteModUrl)

      const origin = 'https://www.protechsavvy.com'

      const organization = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: site.name,
        url: origin,
        // icon-512.png, not logo-512.png: the latter was a byte-identical
        // duplicate and has been deleted. Kept as the raster PNG rather
        // than /logo.svg because Google's Organization logo guidance wants
        // a raster image it can crop to a square.
        logo: `${origin}/icon-512.png`,
        email: CONTACT_EMAIL,
        telephone: TRAINING_PHONE.india.href.replace(/^tel:/, ''),
        address: {
          '@type': 'PostalAddress',
          addressLocality: site.office.city,
          addressRegion: site.office.region,
          addressCountry: site.office.country,
        },
        // sameAs (social profile URLs) omitted -- the footer's social icons
        // aren't wired to real profile links yet (see the "dead footer
        // links" item), so there's nothing true to put here.
      }

      const website = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: site.name,
        url: origin,
      }

      return {
        tags: [
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify(organization),
            injectTo: 'head',
          },
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify(website),
            injectTo: 'head',
          },
        ],
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), organizationJsonLd()],
  base: '/',
  server: {
    port: 5173,
    strictPort: true,
  },
})
