// Aliments ajoutés pour varier les menus. Valeurs moyennes pour 100 g, prêtes à
// l'emploi (cuit quand c'est écrit) : ce sont des repères, comme la base source.
const row = (cat, p, g, f) => ({ cal: Math.round(p * 4 + g * 4 + f * 9), p, g, f, cat });
export const FOODS_EXTRA = {
  "Poisson blanc cuit": row("prot", 21, 0, 1), "Thon frais": row("prot", 24, 0, 1), "Sardines en boîte": row("prot", 24, 0, 11), "Crevettes cuites": row("prot", 21, 0.5, 1),
  "Steak de bœuf maigre": row("prot", 22, 0, 5), "Filet mignon de porc": row("prot", 22, 0, 4), "Jambon blanc": row("prot", 21, 1, 3), "Skyr nature": row("prot", 10, 4, 0.2),
  "Cottage cheese": row("prot", 11, 3, 4), "Tofu ferme": row("prot", 14, 2, 8),
  "Riz basmati cuit": row("glu", 3, 27, 0.5), "Lentilles cuites": row("glu", 9, 17, 0.5), "Haricots rouges cuits": row("glu", 8.5, 16, 0.5), "Pois chiches cuits": row("glu", 8.5, 20, 2.6),
  "Semoule cuite": row("glu", 4, 24, 0.3), "Manioc cuit": row("glu", 1, 33, 0.3), "Pain aux céréales": row("glu", 10, 45, 5), "Muesli sans sucre ajouté": row("glu", 10, 58, 9), "Galettes de riz": row("glu", 8, 80, 3),
  "Orange": row("fruit", 0.9, 9, 0.2), "Kiwi": row("fruit", 1, 11, 0.6), "Ananas": row("fruit", 0.5, 11, 0.2), "Mangue": row("fruit", 0.6, 14, 0.3), "Papaye": row("fruit", 0.5, 9, 0.2), "Fraises": row("fruit", 0.7, 6, 0.3), "Litchis": row("fruit", 0.8, 16, 0.3),
  "Haricots verts": row("leg", 2, 4, 0.2), "Carottes": row("leg", 0.8, 7, 0.3), "Courgettes": row("leg", 1.2, 2, 0.3), "Tomates": row("leg", 0.9, 2.5, 0.2), "Salade verte": row("leg", 1.3, 1.5, 0.2), "Chou-fleur": row("leg", 1.9, 2.5, 0.3),
  "Poivron": row("leg", 1, 5, 0.3), "Concombre": row("leg", 0.6, 1.8, 0.1), "Champignons": row("leg", 3, 1.5, 0.3), "Aubergine": row("leg", 1, 3, 0.2), "Chouchou": row("leg", 0.8, 3.5, 0.1),
  "Noix": row("lip", 15, 7, 65), "Huile de colza": row("lip", 0, 0, 100), "Purée d'amandes": row("lip", 23, 9, 55), "Chocolat noir 70 %": row("lip", 8, 33, 42),
};
