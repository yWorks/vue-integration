import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#2878a8',
          secondary: '#c45a92',
          background: '#edf3f7',
          surface: '#ffffff',
          'on-surface': '#16324f',
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: '#7dc5ed',
          secondary: '#f4a6cf',
          background: '#101a24',
          surface: '#192836',
          'on-surface': '#f2f6fa',
        },
      },
    },
  },
})
