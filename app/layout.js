import './style.css'

export const metadata = { title: 'Öğrenci Portalı' }

export default function Layout({ children }) {
  return <html lang="tr"><body><header><span>Öğrenci Portalı</span></header>{children}</body></html>
}
