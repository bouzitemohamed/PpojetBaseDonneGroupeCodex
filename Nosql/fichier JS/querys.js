// 1) Lister toutes les commandes passées aujourd'hui.
print("\n-- 1) Commandes aujourd'hui --");
const startOfToday = new Date();
startOfToday.setHours(0,0,0,0);
const endOfToday = new Date();
endOfToday.setHours(23,59,59,999);
db.commandes.find({ date_commande: { $gte: startOfToday, $lte: endOfToday } }).pretty();

// 2) Trouver les détails d'un plat du menu par son nom.
print("\n-- 2) Détails d'un plat par nom (ex: 'Pizza Margherita') --");
db.plats_menu.findOne({ nom_plat: "Pizza Margherita" });

// 3) Lister tous les ingrédients avec le nom de leur fournisseur ($lookup).
print("\n-- 3) Ingrédients avec fournisseur (lookup) --");
db.ingredients.aggregate([
  {
    $lookup: {
      from: "fournisseurs",
      localField: "fournisseur_id",
      foreignField: "_id",
      as: "fournisseur"
    }
  },
  { $unwind: { path: "$fournisseur", preserveNullAndEmptyArrays: true } },
  { $project: { nom_ingredient:1, stock_kg:1, fournisseur: "$fournisseur.nom_fournisseur" } }
]).pretty();

// 4) Lister tous les plats tagués 'Végétarien'.
print("\n-- 4) Plats tagués 'Végétarien' --");
db.plats_menu.find({ tags: "Végétarien" }).pretty();

// 5) Afficher toutes les commandes d'un client_id spécifique.
// Remplacez <CLIENT_ID> par l'ObjectId réel ou utilisez un client de test.
print("\n-- 5) Commandes d'un client spécifique --");
const someClient = db.clients.findOne(); // exemple : premier client
if(someClient){
  print("Client exemple:", someClient._id);
  db.commandes.find({ client_id: someClient._id }).sort({ date_commande: -1 }).limit(20).pretty();
}

// 6) Identifier les clients qui n'ont jamais commandé ($lookup).
print("\n-- 6) Clients n'ayant jamais commandé --");
db.clients.aggregate([
  {
    $lookup: {
      from: "commandes",
      localField: "_id",
      foreignField: "client_id",
      as: "commandes"
    }
  },
  { $match: { commandes: { $size: 0 } } },
  { $project: { nom_client:1, email:1 } }
]).pretty();

// 7) Identifier les fournisseurs n'approvisionnant aucun ingrédient ($lookup).
print("\n-- 7) Fournisseurs sans ingrédients --");
db.fournisseurs.aggregate([
  {
    $lookup: {
      from: "ingredients",
      localField: "_id",
      foreignField: "fournisseur_id",
      as: "ingredients"
    }
  },
  { $match: { ingredients: { $size: 0 } } },
  { $project: { nom_fournisseur:1, contact_email:1 } }
]).pretty();

// 8) Compter le nombre d'ingrédients par fournisseur ($group).
print("\n-- 8) Nombre d'ingrédients par fournisseur --");
db.ingredients.aggregate([
  { $group: { _id: "$fournisseur_id", nb_ingredients: { $sum: 1 } } },
  {
    $lookup: {
      from: "fournisseurs",
      localField: "_id",
      foreignField: "_id",
      as: "fournisseur"
    }
  },
  { $unwind: "$fournisseur" },
  { $project: { fournisseur: "$fournisseur.nom_fournisseur", nb_ingredients:1 } },
  { $sort: { nb_ingredients: -1 } }
]).pretty();

// 9) Compter le nombre de fois où chaque plat a été vendu ($unwind, $group).
print("\n-- 9) Nombre de ventes par plat --");
db.commandes.aggregate([
  { $unwind: "$elements_commande" },
  { $group: {
      _id: "$elements_commande.plat_id",
      nom_plat: { $first: "$elements_commande.nom_plat" },
      total_vendu: { $sum: "$elements_commande.quantite" },
      chiffre: { $sum: { $multiply: ["$elements_commande.quantite", "$elements_commande.prix_unitaire"] } }
  }},
  { $sort: { total_vendu: -1 } }
]).pretty();

// 10) Lister les clients ayant passé plus de 5 commandes ($group, $match).
print("\n-- 10) Clients > 5 commandes --");
db.commandes.aggregate([
  { $group: { _id: "$client_id", nb_commandes: { $sum: 1 } } },
  { $match: { nb_commandes: { $gt: 5 } } },
  {
    $lookup: {
      from: "clients",
      localField: "_id",
      foreignField: "_id",
      as: "client"
    }
  },
  { $unwind: "$client" },
  { $project: { "client.nom_client":1, "client.email":1, nb_commandes:1 } },
  { $sort: { nb_commandes: -1 } }
]).pretty();

// 11) Calculer le chiffre d'affaires total par jour ($group, $sum).
print("\n-- 11) Chiffre d'affaires par jour --");
db.commandes.aggregate([
  {
    $group: {
      _id: {
        year: { $year: "$date_commande" },
        month: { $month: "$date_commande" },
        day: { $dayOfMonth: "$date_commande" }
      },
      ca_jour: { $sum: "$montant_total" },
      nb_commandes: { $sum: 1 }
    }
  },
  { $sort: { "_id.year": -1, "_id.month": -1, "_id.day": -1 } }
]).pretty();

// 12) Trouver les 5 plats les plus rentables ($unwind, $group, $sort, $limit).
print("\n-- 12) Top 5 plats les plus rentables --");
db.commandes.aggregate([
  { $unwind: "$elements_commande" },
  {
    $group: {
      _id: "$elements_commande.plat_id",
      nom_plat: { $first: "$elements_commande.nom_plat" },
      quantite_totale: { $sum: "$elements_commande.quantite" },
      revenu_total: { $sum: { $multiply: ["$elements_commande.quantite", "$elements_commande.prix_unitaire"] } }
    }
  },
  { $sort: { revenu_total: -1 } },
  { $limit: 5 }
]).pretty();