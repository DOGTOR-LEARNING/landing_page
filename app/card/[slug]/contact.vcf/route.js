import { cardVcf, getTeamCard } from '@/lib/teamCards'

export async function GET(request, { params }) {
  const { slug } = await params
  const card = getTeamCard(slug)
  if (!card) return new Response('Not found', { status: 404 })

  return new Response(cardVcf(card), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      // inline：iPhone Safari 會直接開啟聯絡人預覽，Android 則下載後開啟
      'Content-Disposition': `inline; filename="${card.slug}.vcf"`,
      'X-Robots-Tag': 'noindex',
    },
  })
}
