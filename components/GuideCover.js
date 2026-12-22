import Image from 'next/image'

export default function GuideCover({ cover, className }) {
  if (!cover) return null

  return (
    <figure className={className}>
      {/* The pre-compressed JPG is also the exact image indexed and shared.
          No runtime image optimizer is needed for these small local files. */}
      <Image
        src={cover.src}
        alt={cover.alt}
        width={cover.width}
        height={cover.height}
        unoptimized
        loading="eager"
        fetchPriority="high"
      />
    </figure>
  )
}
