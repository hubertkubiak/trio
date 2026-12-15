/// <reference types="cypress" />

// eslint-disable-next-line @typescript-eslint/no-namespace
declare namespace Cypress {
  interface Chainable {
    /** Panel of one instrument, found by its visible heading. */
    panel(heading: string): Chainable<JQuery<HTMLElement>>;
  }
}

Cypress.Commands.add('panel', (heading: string) =>
  cy.contains('trio-instrument-panel', heading, { timeout: 20000 }),
);
