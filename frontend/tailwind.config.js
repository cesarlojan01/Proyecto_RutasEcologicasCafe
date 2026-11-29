/**
 * Tokens del design system "Ruta Ecológica Café" (generado con Stitch).
 *
 * Los valores provienen de NuevoFrontendStitch/ruta_ecol_gica_caf/DESIGN.md.
 * Se declaran aquí UNA sola vez para que ningún componente tenga colores ni
 * tamaños de fuente escritos a mano.
 *
 * Nota: create-react-app 5 activa Tailwind automáticamente al detectar este
 * archivo (ver node_modules/react-scripts/config/webpack.config.js, useTailwind),
 * así que no hace falta CRACO ni el CDN de Tailwind.
 */
module.exports = {
  content: ['./src/**/*.{js,jsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        // --- Superficies y texto ---
        surface: '#f2fcf4',
        'surface-dim': '#d2ddd5',
        'surface-bright': '#f2fcf4',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#ecf6ee',
        'surface-container': '#e6f0e9',
        'surface-container-high': '#e0ebe3',
        'surface-container-highest': '#dbe5dd',
        'surface-variant': '#dbe5dd',
        'surface-tint': '#3b6752',
        'on-surface': '#141e19',
        'on-surface-variant': '#414944',
        'inverse-surface': '#29332d',
        'inverse-on-surface': '#e9f3eb',
        background: '#f2fcf4',
        'on-background': '#141e19',
        outline: '#717973',
        'outline-variant': '#c0c8c2',

        // --- Verde bosque: estructura, navegación y marca ---
        primary: '#023423',
        'on-primary': '#ffffff',
        'primary-container': '#1e4b38',
        'on-primary-container': '#8bbaa2',
        'inverse-primary': '#a1d1b8',
        'primary-fixed': '#bdedd3',
        'primary-fixed-dim': '#a1d1b8',
        'on-primary-fixed': '#002114',
        'on-primary-fixed-variant': '#224f3c',

        // --- Terracota: acciones principales y ruta recomendada ---
        secondary: '#a33d17',
        'on-secondary': '#ffffff',
        'secondary-container': '#fc7f54',
        'on-secondary-container': '#6c1e00',
        'secondary-fixed': '#ffdbd0',
        'secondary-fixed-dim': '#ffb59d',
        'on-secondary-fixed': '#390c00',
        'on-secondary-fixed-variant': '#832700',

        tertiary: '#003422',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#134c35',
        'on-tertiary-container': '#84bb9e',
        'tertiary-fixed': '#b6efd0',
        'tertiary-fixed-dim': '#9ad3b4',
        'on-tertiary-fixed': '#002114',
        'on-tertiary-fixed-variant': '#185039',

        error: '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',

        /**
         * Semáforo de estado (óptimo / precaución / crítico). Se usa tanto para
         * el estado de la vía ('bueno' | 'regular' | 'malo') como para el riesgo
         * de deterioro de la carga. Ver src/utils/estados.js.
         */
        ok: '#15803d',
        'ok-container': '#dcfce7',
        'ok-dot': '#16a34a',
        warn: '#b45309',
        'warn-container': '#fef3c7',
        'warn-dot': '#d97706',
        bad: '#b91c1c',
        'bad-container': '#fee2e2',
        'bad-dot': '#dc2626',

        /** Trazo de la ruta recomendada en el mapa (terracota de marca). */
        ruta: '#d46138',
        'ruta-alterna': '#94a3b8',
      },
      fontFamily: {
        headline: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'headline-xl': ['36px', { lineHeight: '44px', fontWeight: '700' }],
        'headline-lg': ['28px', { lineHeight: '36px', fontWeight: '700' }],
        'headline-md': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'headline-sm': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '22px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '18px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', fontWeight: '600' }],
        'label-sm': ['11px', { lineHeight: '14px', fontWeight: '500' }],
      },
      borderRadius: { DEFAULT: '0.5rem', md: '0.75rem', lg: '1rem', xl: '1.5rem' },
      spacing: {
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2.5rem',
        gutter: '1rem',
        'gutter-desktop': '1.5rem',
        margin: '1rem',
        'margin-desktop': '2rem',
      },
      boxShadow: {
        // Sombras tintadas con el verde de marca (nivel 2 y 3 del design system)
        panel: '0 4px 16px -2px rgba(22, 54, 40, 0.08)',
        flotante: '0 12px 32px -4px rgba(22, 54, 40, 0.14)',
      },
      maxWidth: { panel: '460px' },
    },
  },
  plugins: [],
};
