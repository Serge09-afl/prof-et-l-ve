// Simulation d'une base de données en mémoire
// En production, utilisez MongoDB, PostgreSQL, etc.

let users = [
  {
    id: 1,
    nom: "Dupont",
    prenom: "Jean",
    email: "prof@ecole.com",
    password: "$2a$10$XYZ...", // "password123" hashé
    role: "professeur",
  }
];

let notes = [];

let nextUserId = 2;
let nextNoteId = 1;

export const db = {
  // Utilisateurs
  users: {
    findAll: () => users,
    findById: (id) => users.find(u => u.id === parseInt(id)),
    findByEmail: (email) => users.find(u => u.email === email),
    create: (user) => {
      const newUser = { ...user, id: nextUserId++ };
      users.push(newUser);
      return newUser;
    },
    update: (id, data) => {
      const index = users.findIndex(u => u.id === parseInt(id));
      if (index !== -1) {
        users[index] = { ...users[index], ...data };
        return users[index];
      }
      return null;
    }
  },

  // Notes
  notes: {
    findAll: () => notes,
    findByEleveId: (eleveId) => notes.filter(n => n.eleveId === parseInt(eleveId)),
    findById: (id) => notes.find(n => n.id === parseInt(id)),
    create: (note) => {
      const newNote = { ...note, id: nextNoteId++, date: new Date().toISOString() };
      notes.push(newNote);
      return newNote;
    },
    update: (id, data) => {
      const index = notes.findIndex(n => n.id === parseInt(id));
      if (index !== -1) {
        notes[index] = { ...notes[index], ...data };
        return notes[index];
      }
      return null;
    },
    delete: (id) => {
      const index = notes.findIndex(n => n.id === parseInt(id));
      if (index !== -1) {
        notes.splice(index, 1);
        return true;
      }
      return false;
    }
  }
};