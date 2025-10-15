// 1) Ajouter le tag 'Nouveau' à un plat existant ($push)
print("\n-- 1) Ajouter 'Nouveau' à un plat --");
db.plats_menu.updateOne(
  { nom_plat: "Plat 1" },
  { $addToSet: { tags: "Nouveau" } }
);
printjson(db.plats_menu.findOne({ nom_plat: "Plat 1" }));

// 2) Mettre à jour le prix d'un plat ($set)
print("\n-- 2) Mise à jour du prix d'un plat --");
db.plats_menu.updateOne(
  { nom_plat: "Plat 2" },
  { $set: { prix: 14.99 } }
);
printjson(db.plats_menu.findOne({ nom_plat: "Plat 2" }));

// 3) Mettre à jour le statut des commandes 'En cours' depuis plus d'une heure en 'Annulée' ($updateMany)
// On considère "depuis plus d'une heure" par rapport à now.
print("\n-- 3) Annuler commandes 'En cours' > 1h --");
const oneHourAgo = new Date(Date.now() - 1000*60*60);
const res = db.commandes.updateMany(
  { statut: "En cours", date_commande: { $lt: oneHourAgo } },
  { $set: { statut: "Annulée" } }
);
print("Matched:", res.matchedCount, "Modified:", res.modifiedCount);

 
