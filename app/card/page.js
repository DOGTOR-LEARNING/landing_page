import CardPresenter from './CardPresenter'

export const metadata = {
  title: '電子名片｜超棒軟體 SuperB Software',
  description: '超棒軟體 SuperB Software 團隊電子名片',
  robots: { index: false, follow: false },
}

export default function CardsPage() {
  return <CardPresenter />
}
