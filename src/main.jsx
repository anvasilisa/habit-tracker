import React from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider, createTheme } from '@mantine/core'
import '@mantine/core/styles.css'
import '@fontsource-variable/manrope'
import '@fontsource-variable/roboto-condensed'
import './styles.css'
import App from './App.jsx'

const theme = createTheme({
  fontFamily: '"Manrope Variable", system-ui, sans-serif',
  defaultRadius: 'md',
})

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MantineProvider theme={theme} forceColorScheme="light">
      <App />
    </MantineProvider>
  </React.StrictMode>,
)
