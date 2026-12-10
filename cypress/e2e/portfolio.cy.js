describe('Portfolio end-to-end tests', () => {
  beforeEach(() => { cy.visit('/') });

  it('navigates all public pages', () => {
    cy.contains('h1', 'Welcome to my React portfolio.').should('be.visible')
    const nav = (name) => cy.get('#site-navigation').contains('button', name).click()
    nav('About Me'); cy.contains('h1', 'Chhay Khy Lim').should('be.visible')
    cy.contains('a', 'Resume PDF').should('have.attr', 'href', '/resume.pdf')
    nav('Projects'); cy.contains('h1', 'Selected work I want to highlight.').should('be.visible')
    cy.get('.project-card').should('have.length.at.least', 1)
    cy.screenshot('projects-loaded')
    nav('Education'); cy.get('.timeline-item').should('have.length.at.least', 1)
    nav('Services'); cy.get('.service-card').should('have.length', 4)
    nav('Contact Me'); cy.contains('h1', "Let's connect.").should('be.visible')
    cy.get('input[name="firstName"]').should('be.disabled')
    cy.screenshot('contact-read-only')
  })

  it('reads actual project and education records from the API', () => {
    cy.request('/api/projects').its('body').should('be.an', 'array').and('not.be.empty')
    cy.request('/api/education').its('body').should('be.an', 'array').and('not.be.empty')
  })

  it('rejects invalid login and prevents unauthorized changes', () => {
    cy.get('#site-navigation').contains('button', 'Sign In').click()
    cy.get('input[type=email]').type('invalid-test@example.invalid')
    cy.get('input[type=password]').type('invalid-test-password', { log: false })
    cy.get('form').contains('button', 'Sign In').click()
    cy.contains('[role=alert]', 'Invalid credentials').should('be.visible')
    cy.screenshot('invalid-login')
    cy.request({ method:'POST', url:'/api/projects', body:{title:'Unauthorized test'}, failOnStatusCode:false }).its('status').should('eq',401)
  })

  it('Verify portfolio navigation', function() {
    cy.get('#site-navigation button:nth-child(2)').click();
    cy.get('#site-navigation button:nth-child(3)').click();
    cy.get('#site-navigation button:nth-child(4)').click();
    cy.get('#site-navigation button:nth-child(5)').click();
    cy.get('#site-navigation button:nth-child(6)').click();
    cy.get('#site-navigation button:nth-child(7)').click();
    cy.get('#site-navigation button:nth-child(8)').click();
  });
})
