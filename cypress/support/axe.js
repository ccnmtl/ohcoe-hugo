// Minimal local replacement for cypress-axe (whose peer dependency range
// does not yet allow the current Cypress major). Provides the same
// cy.injectAxe() / cy.checkA11y() commands used by the specs.

Cypress.Commands.add('injectAxe', () => {
    cy.readFile('node_modules/axe-core/axe.min.js', 'utf8', {log: false})
        .then((source) => {
            cy.window({log: false}).then((win) => {
                win.eval(source);
            });
        });
});

Cypress.Commands.add('checkA11y', (context, options) => {
    cy.window({log: false}).then((win) => {
        if (!win.axe) {
            throw new Error('axe is not loaded; call cy.injectAxe() first');
        }
        return win.axe.run(context || win.document, options || {});
    }).then(({violations}) => {
        if (violations.length === 0) {
            return;
        }
        const summary = violations.map((v) => {
            const nodes = v.nodes.map((n) => `    ${n.target.join(' ')}`)
                .join('\n');
            return `${v.id} (${v.impact}): ${v.help}\n${nodes}`;
        }).join('\n\n');
        throw new Error(
            `${violations.length} accessibility violation(s):\n\n${summary}`);
    });
});
