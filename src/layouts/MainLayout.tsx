import { Outlet } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Navbar } from '../components/Navbar'

export function MainLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#fef3c7_0%,_#fff_45%,_#f8fafc_100%)] text-slate-900">
      <Navbar />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
