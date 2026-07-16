import type { ReactNode } from 'react'

interface AppShellProps {
  children: ReactNode
}

/**
 * Centers app content in a single, phone-width column. Sherlock Tin is a
 * focused personal tool, not a marketing site, so we keep the layout
 * simple and consistent everywhere instead of building a responsive grid.
 *
 * The fade-in is done in plain CSS (see index.css: `.page-enter`) rather
 * than Framer Motion. AppShell wraps every single page, so pulling in the
 * animation runtime here means every route pays for it before it can
 * render anything - not worth it for one opacity transition. Framer
 * Motion is still available in the project for feature-specific
 * animations that need real gesture/layout support.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="page-enter mx-auto flex min-h-screen w-full max-w-md flex-col bg-background">
      {children}
    </div>
  )
}
