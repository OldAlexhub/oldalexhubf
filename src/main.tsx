import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import '@fontsource-variable/jetbrains-mono'
import './styles/style.css'
import './styles/public.css'
import App from './App'

// Keep provider redirect credentials out of subsequent navigation and referrers.
const redirect = new URL(window.location.href)
if (
  redirect.searchParams.has('payment_intent_client_secret') ||
  redirect.searchParams.has('setup_intent_client_secret')
) {
  for (const key of [
    'payment_intent_client_secret',
    'setup_intent_client_secret',
    'payment_intent',
    'setup_intent',
    'redirect_status',
  ])
    redirect.searchParams.delete(key)
  window.history.replaceState(window.history.state, '', redirect)
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
