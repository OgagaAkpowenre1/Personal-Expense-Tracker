import { render } from 'preact'
import './index.css'
import { App } from './app.tsx'
import { initTheme } from './store/theme.ts'
import { registerSW } from 'virtual:pwa-register';


registerSW({ immediate: true });
initTheme()
render(<App />, document.getElementById('app')!)
