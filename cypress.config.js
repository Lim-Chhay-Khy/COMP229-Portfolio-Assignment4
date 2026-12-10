import { defineConfig } from 'cypress'
export default defineConfig({
  video: true,
  screenshotOnRunFailure: true,
  e2e: {
    baseUrl: 'http://localhost:5173',
    supportFile: false,
    specPattern: 'cypress/e2e/**/*.cy.js',
  },
  viewportWidth: 1280,
  viewportHeight: 800,
})
