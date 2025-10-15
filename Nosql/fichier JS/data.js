// Sélection de la base
use bistro_modern;

// Récupérer arrays utiles
const plats = db.plats_menu.find().toArray();
const clients = db.clients.find().toArray();

if (plats.length === 0 || clients.length === 0) {
  throw new Error("Plats ou clients manquants. Exécuter setup.js d'abord.");
}

// Helper : nombre aléatoire entier
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Génération des commandes
const commandes = [];
const totalCommandes = 500;

for (let i = 0; i < totalCommandes; i++) {
  const client = clients[randomInt(0, clients.length - 1)];
  const nbItems = randomInt(1, 5);
  const elements = [];
  let montant = 0;

  for (let j = 0; j < nbItems; j++) {
    const plat = plats[randomInt(0, plats.length - 1)];
    const qte = randomInt(1, 3);
    elements.push({
      plat_id: plat._id,
      nom_plat: plat.nom_plat,
      quantite: qte,
      prix_unitaire: plat.prix
    });
    montant += qte * plat.prix;
  }

  // date_commande aléatoire dans les 90 derniers jours
  const now = Date.now();
  const delta = randomInt(0, 90 * 24 * 60 * 60 * 1000);
  const dateCommande = new Date(now - delta);

  // statut aléatoire
  let statut = "Payée";
  if (Math.random() >= 0.8) {
    statut = "Annulée";
  } else if (Math.random() >= 0.9) {
    statut = "En cours";
  }

  commandes.push({
    client_id: client._id,
    numero_table: randomInt(1, 20),
    date_commande: dateCommande,
    statut: statut,
    montant_total: Math.round(montant * 100) / 100,
    elements_commande: elements
  });
}

// Insérer en batches pour éviter les limites
const batchSize = 200;
for (let k = 0; k < commandes.length; k += batchSize) {
  const slice = commandes.slice(k, k + batchSize);
  const result = db.commandes.insertMany(slice);
  printjson({ batch: k / batchSize + 1, insertedCount: Object.keys(result.insertedIds).length });
}

// Afficher total commandes
const total = db.commandes.countDocuments();
print("Insertion terminée : " + total + " commandes dans la collection.");
