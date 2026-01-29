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
    cy.visit("/");
    cy.contains("Agenda de");
  });

  it("deve incluir um contato", () => {
    const contact = createContact();

    fillForm(contact);
    submitForm();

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

    fillForm(contact);
    submitForm();
    openEditFor(contact.name);

    fillForm(updated);
    submitEdit();

    cy.contains(".contato", updated.name).within(() => {
      cy.contains(updated.phone);
      cy.contains(updated.email);
    });
  });

  it("deve remover um contato", () => {
    const contact = createContact();

    fillForm(contact);
    submitForm();
    deleteContact(contact.name);

    cy.contains(".contato", contact.name).should("not.exist");
  });
});
