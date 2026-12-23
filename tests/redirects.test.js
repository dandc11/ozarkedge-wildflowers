/** @jest-environment node */
import nextConfig from '../next.config'

const SHOOTING_STAR_OLD =
  'shooting-stardodecatheon-meadia-was-named-for-dr-richard-mead-1673-1754-who-was-an-english-scientist-and-physician-to-king-george-there-is-a-lot-of-information-about-dr-mead-on-the-internet-he-w'

describe('renamed plant redirects', () => {
  it.each([
    ['purple-cress-cardamine-douglasii', 'purple-cress-cardamine-douglassii'],
    ['puprle-beardtongue-penstemon-cobaea', 'showy-beardtongue-penstemon-cobaea'],
    ['wildow-s-cross-sedum-pulchellum', 'widows-cross-sedum-pulchellum'],
    [
      'slender-mountain-mint-pycnanthemum-tenufolium',
      'slender-mountain-mint-pycnanthemum-tenuifolium',
    ],
    ['ozark-sunflower-helianthus-silphiodes', 'ozark-sunflower-helianthus-silphioides'],
    [SHOOTING_STAR_OLD, 'shooting-star-primula-meadia'],
    [
      'whitewand-beardtongue-tubed-beardtongus-penstemon-tubaeflorus',
      'whitewand-beardtongue-penstemon-tubaeflorus',
    ],
  ])('permanently redirects %s', async (from, to) => {
    const redirects = await nextConfig.redirects()

    expect(redirects).toContainEqual({
      source: `/native-plants/${from}`,
      destination: `/native-plants/${to}`,
      permanent: true,
    })
  })
})
