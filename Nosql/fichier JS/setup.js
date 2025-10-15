
use bistro_modern;



// --- Fournisseurs (10) ---
const fournisseurs = [
  "Le Jardin Local","Ferme du Coin","Les Aromates","Primeurs Express","Marine Délices",
  "Fromagerie Belle","Boucherie Centrale","Epicerie Fine","Boissons & Co","Herbes Fraiches"
].map(nom=>({ nom_fournisseur: nom, contact_email: nom.toLowerCase().replace(/\s+/g,'')+"@example.com" }));

db.fournisseurs.insertMany(fournisseurs);
const fournisseursArr = db.fournisseurs.find().toArray();

// --- Ingredients (50) ---
const nomIngredients = [
  "Tomate","Mozzarella","Basilic","Farine","Levure","Sel","Poivre","Huile d'olive","Ail","Oignon",
  "Lait","Beurre","Sucre","Oeuf","Poulet","Boeuf","Porc","Saumon","Crevettes","Riz","Pates",
  "Champignon","Poivron","Courgette","Carotte","Pommes de terre","Citron","Creme fraiche","Miel",
  "Chocolat","Fraise","Banane","Fromage bleu","Fromage comte","Olive","Thym","Romarin","Persil",
  "Coriandre","Gingembre","Paprika","Cumin","Cannelle","Noix","Amande","Noisette","Brocoli","Epinard",
  "Laitue","Vinaigre","Sauce soja","Bouillon de volaille","Pomme"
];

const ingredientsDocs = nomIngredients.map((nom, idx) => ({
  nom_ingredient: nom,
  stock_kg: Math.round((Math.random()*50 + 1)*10)/10,
  fournisseur_id: fournisseursArr[idx % fournisseursArr.length]._id
}));

db.ingredients.insertMany(ingredientsDocs);

// --- Plats menu (40) ---
const categories = ["Entrée","Plat Principal","Dessert","Boisson","Accompagnement"];
const tagOptions = [["Végétarien"], ["Végétarien","Populaire"], ["Sans Gluten"], ["Nouveau"], ["Populaire"], []];

function randTags(){
  const t = tagOptions[Math.floor(Math.random()*tagOptions.length)];
  return t;
}

const plats = [];
for(let i=1;i<=40;i++){
  const nom = "Plat " + i;
  const prix = Math.round((Math.random()*20 + 3)*100)/100; // 3.00 - 23.00
  plats.push({
    nom_plat: (i <= 5 ? ["Pizza Margherita","Salade César","Steak Frites","Soupe du Jour","Tarte Tatin"][i-1] : nom),
    description: "Description de " + (i <= 5 ? ["Pizza","Salade","Steak","Soupe","Tarte"][i-1] : nom),
    prix: prix,
    categorie: categories[Math.floor(Math.random()*categories.length)],
    tags: randTags()
  });
}
db.plats_menu.insertMany(plats);

// --- Clients (100) ---
var clients = [];
for (var i = 1; i <= 100; i++) {
  clients.push({
    nom_client: "Client_" + i,
    email: "client" + i + "@mail.com",
    telephone: "06" + String(10000000 + i).slice(-8)
  });
}
var result = db.clients.insertMany(clients);
printjson(result);

