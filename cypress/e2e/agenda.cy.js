const createContact = () => {
  const id = Date.now();
  return {
    name: `Contato ${id}`,
    email: `contato${id}@email.com`,
    phone: `11999${String(id).slice(-5)}`,
  };
};

const fillForm = (contact) => {
  cy.get('input[placeholder="Nome"]').clear().type(contact.name);
  cy.get('input[placeholder="E-mail"]').clear().type(contact.email);
  cy.get('input[placeholder="Telefone"]').clear().type(contact.phone);
};

const submitForm = () => {
  cy.contains("button", "Adicionar").click();
};

const submitEdit = () => {
  cy.contains("button", "Salvar").click();
};

const openEditFor = (name) => {
  cy.contains(".contato", name).within(() => {
    cy.contains("button", "Editar").click();
  });
};

const deleteContact = (name) => {
  cy.contains(".contato", name).within(() => {
    cy.contains("button", "Deletar").click();
  });
};

describe("Agenda de contatos", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/contatos").as("getContatos");
    cy.visit("/");
    cy.wait("@getContatos");
    cy.contains("Agenda de");
  });

  it("deve incluir um contato", () => {
    const contact = createContact();

    cy.intercept("POST", "**/api/contatos").as("postContato");
    fillForm(contact);
    submitForm();
    cy.wait("@postContato");

    cy.contains(".contato", contact.name).within(() => {
      cy.contains(contact.phone);
      cy.contains(contact.email);
    });
  });

  it("deve alterar um contato", () => {
    const contact = createContact();
    const updated = {
      ...contact,
      name: `${contact.name} Editado`,
      email: `editado-${contact.email}`,
      phone: `11988${contact.phone.slice(-5)}`,
    };

    cy.intercept("POST", "**/api/contatos").as("postContato");
    fillForm(contact);
    submitForm();
    cy.wait("@postContato");
    openEditFor(contact.name);

    cy.contains("button", "Salvar").should("be.visible");
    cy.contains("button", "Cancelar").should("be.visible");

    cy.intercept("PUT", "**/api/contatos").as("putContato");
    fillForm(updated);
    submitEdit();
    cy.wait("@putContato");

    cy.contains(".contato", updated.name, { timeout: 10000 }).within(() => {
      cy.contains(updated.phone);
      cy.contains(updated.email);
    });
  });

  it("deve remover um contato", () => {
    const contact = createContact();

    cy.intercept("POST", "**/api/contatos").as("postContato");
    fillForm(contact);
    submitForm();
    cy.wait("@postContato");
    cy.intercept("DELETE", "**/api/contatos").as("deleteContato");
    deleteContact(contact.name);
    cy.wait("@deleteContato");

    cy.contains(".contato", contact.name).should("not.exist");
  });
});
