import createWrapper from '@awsui/components-react/test-utils/selectors';
import { testId } from '../helpers/test-id';

const levelInput = createWrapper().findInput(testId('level')).findNativeInput().toSelector();
const points = testId('points');

describe('daily missions', () => {
  it('is reachable from the experience calculator and calculates points for valid levels', () => {
    cy.visit('/exp');
    cy.contains('a', 'Ежедневные задания').click();
    cy.location('pathname').should('equal', '/monthly');
    cy.reload();
    cy.get(points).should('not.exist');

    cy.get(levelInput).type('0');
    cy.get(points).should('have.text', '0');
    cy.get(levelInput).clear().type('11,3');
    cy.get(points).should('have.text', '638');
    cy.get(levelInput).clear().type('20');
    cy.get(points).should('have.text', '2000');

    cy.get(levelInput).clear().type('21');
    cy.contains('Неверное значение').should('be.visible');
    cy.get(points).should('not.exist');
    cy.get(levelInput).clear().type('abc');
    cy.contains('Неверное значение').should('be.visible');
    cy.get(points).should('not.exist');
    cy.get(levelInput).clear();
    cy.contains('Неверное значение').should('not.exist');
    cy.get(points).should('not.exist');
  });
});
