// Le compte d'essai affiché sur la page de connexion de la Boutique TP.
export const compteValide = { email: 'testeur@example.com', mdp: 'Secret123' };

// Chaque ligne deviendra un test : un nom clair, une saisie, un seul défaut.
export const comptesRefuses = [
  { cas: 'mauvais mot de passe', email: 'testeur@example.com', mdp: 'Secret124' },
  { cas: 'e-mail inconnu', email: 'inconnu@example.com', mdp: 'Secret123' },
  { cas: 'mot de passe en minuscules', email: 'testeur@example.com', mdp: 'secret123' },
  { cas: 'espace en trop à la fin', email: 'testeur@example.com', mdp: 'Secret123 ' },
];
