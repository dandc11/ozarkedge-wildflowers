const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

// Plant pages whose misspelled or overlong slugs were corrected in Sanity
const RENAMED_PLANT_SLUGS = [
  ['purple-cress-cardamine-douglasii', 'purple-cress-cardamine-douglassii'],
  ['puprle-beardtongue-penstemon-cobaea', 'showy-beardtongue-penstemon-cobaea'],
  ['wildow-s-cross-sedum-pulchellum', 'widows-cross-sedum-pulchellum'],
  [
    'slender-mountain-mint-pycnanthemum-tenufolium',
    'slender-mountain-mint-pycnanthemum-tenuifolium',
  ],
  ['ozark-sunflower-helianthus-silphiodes', 'ozark-sunflower-helianthus-silphioides'],
  [
    'shooting-stardodecatheon-meadia-was-named-for-dr-richard-mead-1673-1754-who-was-an-english-scientist-and-physician-to-king-george-there-is-a-lot-of-information-about-dr-mead-on-the-internet-he-w',
    'shooting-star-primula-meadia',
  ],
  [
    'whitewand-beardtongue-tubed-beardtongus-penstemon-tubaeflorus',
    'whitewand-beardtongue-penstemon-tubaeflorus',
  ],
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Bypass /_next/image proxy — request images directly from Sanity CDN
    // at the exact resolution needed for each srcset entry
    loader: 'custom',
    loaderFile: './sanity/lib/sanity.loader.js',
    // Predefine qualities used across the app to avoid future warnings
    qualities: [75, 80, 85, 90, 95],
  },
  async redirects() {
    return [
      {
        source: '/favicon-192x192.png',
        destination: '/android-chrome-192x192.png',
        permanent: false,
      },
      ...RENAMED_PLANT_SLUGS.map(([from, to]) => ({
        source: `/native-plants/${from}`,
        destination: `/native-plants/${to}`,
        permanent: true,
      })),
    ]
  },
  async headers() {
    return [
      {
        // Allow Sanity Studio (hosted and local) to embed the site in an iframe
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'self' https://*.sanity.io https://*.sanity.studio http://localhost:3333",
          },
        ],
      },
    ]
  },
}

module.exports = withBundleAnalyzer(nextConfig)
