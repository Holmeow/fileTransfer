import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import ErrorPage from './components/ErrorPage'
import NotFound from './components/NotFound'
// >>> fileTransfer:begin — subpath support
import { BASE_PATH } from '../custom/base-path'
// <<< fileTransfer:end

export function getRouter() {
  return createRouter({
    // >>> fileTransfer:begin — subpath support
    basepath: BASE_PATH || '/',
    // <<< fileTransfer:end
    routeTree,
    scrollRestoration: true,
    defaultViewTransition: true,
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: ErrorPage,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
