const currentStep = () =>
  cy.get('trio-instrument-panel .step-number.is-current');

describe('Trio', () => {
  it('loads all three instruments', () => {
    cy.visit('/');
    cy.panel('Perkusja').find('button.cell').should('have.length', 24);
    cy.panel('Bas').find('button.cell').should('have.length', 40);
    cy.panel('Klawisze').find('button.cell').should('have.length', 32);
  });

  it('advances the step on play and clears it on stop', () => {
    cy.visit('/');
    cy.panel('Klawisze').find('button.cell').should('have.length', 32);

    cy.contains('button', 'Graj').click();
    currentStep().should('exist');
    currentStep()
      .first()
      .invoke('text')
      .then((first) => {
        currentStep().first().invoke('text').should('not.equal', first);
      });

    cy.contains('button', 'Stop').click();
    currentStep().should('not.exist');
  });

  it('toggles aria-pressed when a cell is clicked', () => {
    cy.visit('/');
    const cell = () => cy.get('[aria-label="Werbel, krok 2"]', { timeout: 20000 });
    cell().should('have.attr', 'aria-pressed', 'false');
    cell().click();
    cell().should('have.attr', 'aria-pressed', 'true');
    cell().click();
    cell().should('have.attr', 'aria-pressed', 'false');
  });

  it('shows the bass failure while drums and keys keep playing', () => {
    cy.visit('/?fail=bass');
    cy.panel('Bas').should('contain.text', 'Basista nie dojechał.');
    cy.panel('Bas').should('contain.text', 'Reszta zespołu gra dalej.');
    cy.panel('Perkusja').find('button.cell').should('have.length', 24);
    cy.panel('Klawisze').find('button.cell').should('have.length', 32);

    cy.contains('button', 'Graj').click();
    cy.panel('Perkusja').find('.step-number.is-current').should('exist');
    cy.panel('Klawisze').find('.step-number.is-current').should('exist');
    cy.contains('button', 'Stop').click();
  });

  it('creates exactly one clock for the shell and three instruments', () => {
    cy.visit('/');
    cy.panel('Perkusja').find('button.cell').should('have.length', 24);
    cy.panel('Bas').find('button.cell').should('have.length', 40);
    cy.panel('Klawisze').find('button.cell').should('have.length', 32);
    cy.window().its('__trioClocks').should('equal', 1);
  });
});
