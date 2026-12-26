// réponse type de Claude, pour les essais
export const answer = (over={}) => ({title:"Construire puis dessiner",why:"Tes bras et tes abdos manquaient de travail.",
 phases:[{name:"Construction",what:"Charges lourdes, tout le corps.",kind:"build",weeks:8,kcal:8,protein:2,fat:0.9,days:[
 {day:1,name:"Jambes",ex:[["back-squat",4,"6-8",150,""],["souleve-de-terre-roumain-halteres",3,"8-10",120,""],["leg-press",3,"12-15",90,""],["leg-curl-debout",3,"8-10",75,""],["mollets-unilateraux",3,"12-15",60,""]],cardio:null},
 {day:2,name:"Pectoraux, épaules, triceps",ex:[["developpe-incline-barre",4,"6-8",120,""],["developpe-halteres-plat",3,"8-10",90,""],["elevations-laterales-halteres",4,"12-15",60,""],["extensions-triceps-barre-ez",4,"8-10",75,""],["extensions-triceps-poulie",3,"10-12",60,""]],cardio:null},
 {day:3,name:"Piscine et abdos",ex:[["crunch-a-la-poulie",4,"10-12",60,""],["releves-de-jambes-suspendu",4,"10-12",60,""]],cardio:["aquahiit",1]},
 {day:4,name:"Dos et biceps",ex:[["tractions-prise-neutre-chin-up",4,"8,8,6,6",120,""],["rowing-barre-buste-penche-pronation",4,"6-8",90,""],["curl-halteres-incline",4,"8-10",75,""],["curl-barre-debout",4,"8-10",75,""]],cardio:null},
 {day:5,name:"Bras et épaules",ex:[["curl-halteres",4,"10-12",0,"enchaîné"],["extensions-triceps-poulie",4,"10-12",75,""],["elevations-laterales-halteres",4,"12-15",60,""]],cardio:["inter",1]}]},
 {name:"Bras, épaules, abdos",what:"Plus de séries sur tes priorités.",kind:"focus",weeks:8,kcal:5,protein:2,fat:0.9},
 {name:"Semaine légère",what:"",kind:"light",weeks:1},
 {name:"Sèche douce",what:"Mêmes charges, plus de cardio.",kind:"cut",weeks:8,kcal:-15,protein:2.3,fat:0.8},{name:"Bilan",what:"Photos et mesures.",kind:"final",weeks:1,kcal:0,protein:2,fat:0.9}],
 menus:Array.from({length:7},(_, i)=>[["Œufs entiers","Pain complet","Banane"],["Blanc de poulet","Riz basmati cuit","Haricots verts","Huile d'olive"],["Skyr nature",i%2?"Litchis":"Kiwi","Amandes"],["Saumon","Pommes de terre","Courgettes"]]),...over});
