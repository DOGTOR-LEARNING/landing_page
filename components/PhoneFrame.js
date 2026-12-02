import Image from 'next/image'
import styles from './PhoneFrame.module.css'

/** An app screenshot (920×2000) inside a drawn phone bezel. */
export default function PhoneFrame({ src, alt, priority = false, className = '', sizes = '(max-width: 768px) 70vw, 320px' }) {
  return (
    <div className={`${styles.phone} ${className}`}>
      <div className={styles.screen}>
        <Image src={src} alt={alt} width={920} height={2000} priority={priority} sizes={sizes} className={styles.img} />
      </div>
    </div>
  )
}
