export function guideSectionId(index) {
  return `section-${index + 1}`
}

export default function GuideTableOfContents({ sections, faq, heading, faqLabel, className }) {
  if (!sections?.length) return null

  return (
    <nav className={className} aria-label={heading}>
      <p>{heading}</p>
      <ul>
        {sections.map((section, index) => (
          <li key={index}>
            <a href={`#${guideSectionId(index)}`}>{section.h2}</a>
          </li>
        ))}
        {faq?.length > 0 && <li><a href="#faq">{faqLabel}</a></li>}
      </ul>
    </nav>
  )
}
