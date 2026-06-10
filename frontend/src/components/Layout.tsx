import { Moon, Sun, Home, Wrench, Archive, Settings as SettingsIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: Home, label: 'Dashboard' },
  { to: '/properties', icon: Wrench, label: 'Properties' },
  { to: '/maintenance', icon: Wrench, label: 'Maintenance' },
  { to: '/archive', icon: Archive, label: 'Archive' },
  { to: '/settings', icon: SettingsIcon, label: 'Settings' },
]

export function Layout() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const location = useLocation()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <div className="flex h-screen">
      <aside className="w-56 border-r bg-card p-4 flex flex-col gap-2">
        <Link to="/" className="text-lg font-bold mb-4 flex items-center gap-2">
          <Wrench className="h-5 w-5" /> HOMI
        </Link>
        {navItems.map(item => (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
              location.pathname === item.to
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-muted',
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
        <div className="mt-auto">
          <button
            onClick={() => setDark(!dark)}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted w-full"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {dark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}
