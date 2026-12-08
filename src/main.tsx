import { render } from 'preact'
import './index.css'
import { App } from './app.tsx'
import { initTheme } from './store/theme.ts'

initTheme()
render(<App />, document.getElementById('app')!)
