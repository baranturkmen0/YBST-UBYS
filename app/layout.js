import Image from 'next/image'
import Link from 'next/link'
import './style.css'

const university = 'Bandırma Onyedi Eylül Üniversitesi'

export const metadata = { title: 'Öğrenci Portalı | ' + university }

export default function Layout({ children }) {
  return (
    <html lang="tr">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            <Image src="/banu-logo.png" alt="" width={52} height={52} priority className="brand-logo" />
            <span><strong>{university}</strong><small>Öğrenci Bilgi Sistemi</small></span>
          </Link>
          <span className="demo-label">Ödev demosu</span>
        </header>
        {children}
      </body>
    </html>
  )
}
