import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {EXERCISES} from '../src/data/library.js';
import {videoFor} from '../src/data/exercise-videos.js';

// Doc 109 : la consigne lue est courte (10 s). Les repères de technique et les
// réserves sur le clip vivent désormais dans les textes écrits de la fiche.
const written = (v) => [v.coaching.title, v.coaching.handCue, v.coaching.movementCue, v.coaching.notice].filter(Boolean).join(" ");

const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
test('ischios : clips intacts, réutilisations strictes, réserves et GIF conservés',()=>{
 const groups=[
  ['1794907712213','ccbfe5f69c3b7790cb1d978937205dd41024985bb00ef45515881860c7bfe688',['leg-curl-debout']],
  ['1794907760189','699ca993773959ad18fdc4beece186a49f82b9b36f232414dbbe3aba97970cf5',['souleve-de-terre','souleve-de-terre-test-1rm']],
  ['1794813317152','78f508fea0d698975a5fa6fdde51434de873f1523b88fc6df97c1670a3aff970',['glute-ham-raise']],
  ['1794812024968','d85f05bab4d347a5fa7def6972e131f5bb99341f15a02d1dd16d311ba11f1eaa',['leg-curl-allonge-pieds-pointes']],
  ['1794812184910','36b99092fac4c58014803fa8cf2ab4c0fecc42be9d941a012ab552239f4134fd',['leg-curl-allonge-1-1-4-en-haut']],
  ['1794726183867','8d4d33a062dd3a654eabbf284782630dda384d14a29b5f1beed3872f1305f18f',['leg-curl-allonge-pieds-flechis']],
  ['1794722270047','679da3598e57c0542c49402a80c6ec60b3afa5c499e072f308d72e257ee2ec34',['souleve-de-terre-roumain-unilateral-haltere']],
  ['1794722705821','930e7163bff3850c25c7860613a51bc9dee389c83b3e3f8dd15120651ca2e642',['back-extension-horizontal']],
  ['1794640022808','89b42e02888cd55e56bba1442097f5d8590ae10e0ed1d7d4e994bf64f295d91a',['good-morning-debout']],
  ['1794629525692','5729a304d9d795eed439ffec5da88fd65df3cf34119c22fe0c189a1833b809e9',['souleve-de-terre-roumain-halteres']],
  ['1794629898835','4821aba4b0ff92958710424bbce57ca1de2a17a1171fae931b870c93ca9261af',['leg-curl-allonge','leg-curl-machine','leg-curl-machine-ou-swiss-ball-leg-curl']],
  ['1794630191344','43f98d0878d05b3ce54770759341da34ec14cac7fb8b24e3c41ec16cba02c48c',['souleve-de-terre-roumain-barre','souleve-de-terre-roumain-barre-test-3-5-reps']],
  ['1795068446835','e63d6ed5d11afc7971f4e4ecf5efd6c7dce7aceda16765e50d9feb8566089c0b',['souleve-de-terre-roumain-unilateral']],
  ['1795067608663','a0459ecc88c12885da0624e0048ff134ee18b81926fb1e10a4e7511e7ef59065',['souleve-de-terre-partiel']],
  ['1795067763520','97e7af519787f92e45045175a79a3ccc3a6f76a51fee1afb6c51ad42b70ea490',['souleve-de-terre-partiel-prise-snatch']],
 ];
 for(const [source,hash,ids] of groups){
  assert.equal(sha(`../${source}.mp4`),hash);
  for(const id of ids){
   const ex=EXERCISES.find(e=>e.id===id),video=videoFor(ex);assert.ok(ex);assert.equal(video.status,'coached');
   assert.ok(video.coaching.spoken);assert.ok(video.coaching.notice);
   for(const root of ['public','release']){assert.equal(sha(root+video.src),hash); assert.ok(readFileSync(root+video.poster).length);if (!videoFor(ex.id)) assert.ok(readFileSync(root + ex.gif).length);}
   if (!videoFor(ex.id)) assert.equal(sha("public" + ex.gif), sha("release" + ex.gif));
  }
 }
 assert.match(videoFor('souleve-de-terre-roumain-barre').coaching.notice,/tête est coupée/);
 assert.doesNotMatch(videoFor('souleve-de-terre-roumain-barre').coaching.notice + videoFor('souleve-de-terre-roumain-barre').coaching.spoken, /à refaire|doit être refaite/);
 const good = EXERCISES.find(e=>e.id==='good-morning-debout');
 assert.deepEqual([good.defaultSets,good.repScheme,good.tempo,good.rest,good.gif],[5,'8-10','3010',60,'/media/f0a30121a67e2645.gif']);
 assert.match(written(videoFor(good)),/trapèzes/);
 assert.match(videoFor('leg-curl-machine-ou-swiss-ball-leg-curl').coaching.notice,/swiss-ball/);
 const unilateral=EXERCISES.find(e=>e.id==='souleve-de-terre-roumain-unilateral-haltere');
 assert.deepEqual([unilateral.defaultSets,unilateral.repScheme,unilateral.tempo,unilateral.rest,unilateral.gif],[3,'10/côté','3011',60,'/media/e5532fe8fa9b40e9.gif']);
 assert.match(videoFor(unilateral).coaching.notice,/haltère.*plus clairement visible/);
 assert.equal(videoFor(unilateral).avoidSilentPreview,true);
 const back=EXERCISES.find(e=>e.id==='back-extension-horizontal');
 assert.deepEqual([back.defaultSets,back.repScheme,back.tempo,back.rest,back.gif],[5,'12-15','3010',120,'/media/6cfcff2b2b4dcee5.gif']);
 assert.match(videoFor(back).coaching.notice,/Ne copiez pas/);
 assert.equal(videoFor(back).avoidSilentPreview,true);
 const flechis=EXERCISES.find(e=>e.id==='leg-curl-allonge-pieds-flechis');
 assert.deepEqual([flechis.defaultSets,flechis.repScheme,flechis.tempo,flechis.rest,flechis.gif],[5,'6-8','4010',60,'/media/b954305f0f5568b2.gif']);
 assert.equal(videoFor(flechis).avoidSilentPreview,true);
 assert.match(videoFor(flechis).coaching.notice,/rouleau semble se détacher/);
 assert.match(written(videoFor(flechis)),/pointes vers les tibias|pieds fléchis vers les tibias/);
 for (const [id,sets,reps,tempo,rest,gif] of [
  ['glute-ham-raise',5,'5-7','4010',120,'/media/72ee533b1621d1e9.gif'],
  ['leg-curl-allonge-pieds-pointes',5,'6-8','4010',60,'/media/1bdd45afb59cc298.gif'],
  ['leg-curl-allonge-1-1-4-en-haut',5,'4-6','3210',60,'/media/1bdd45afb59cc298.gif'],
 ]) {
  const e=EXERCISES.find(e=>e.id===id);
  assert.deepEqual([e.defaultSets,e.repScheme,e.tempo,e.rest,e.gif],[sets,reps,tempo,rest,gif]);
  assert.equal(videoFor(e).avoidSilentPreview,true);
 }
 assert.match(videoFor('glute-ham-raise').coaching.notice,/appuis des deux genoux et chevilles/);
 assert.doesNotMatch(videoFor('glute-ham-raise').coaching.notice,/descend sous l'horizontale/);
 assert.match(written(videoFor('leg-curl-allonge-pieds-pointes')),/pointes éloignées des tibias|éloignant les pointes des tibias/);
 assert.match(videoFor('leg-curl-allonge-1-1-4-en-haut').coaching.notice,/deux montées et descentes complètes/);
 assert.match(written(videoFor('leg-curl-allonge-1-1-4-en-haut')),/portion partielle|vérifiez la méthode/i);
 const standing=EXERCISES.find(e=>e.id==='leg-curl-debout');
 assert.deepEqual([standing.defaultSets,standing.repScheme,standing.tempo,standing.rest,standing.gif],[4,'8-10','4010',90,'/media/9bfb90294c482fc0.gif']);
 assert.match(videoFor(standing).coaching.notice,/boucle saute/);
 const dead=EXERCISES.find(e=>e.id==='souleve-de-terre');
 assert.deepEqual([dead.defaultSets,dead.repScheme,dead.tempo,dead.rest,dead.gif],[5,'5-7','4210',120,'/media/e5532fe8fa9b40e9.gif']);
 assert.match(dead.note,/Pause de 2 s/);
 assert.match(videoFor(dead).coaching.notice,/pause de deux secondes.*n'est pas clairement démontrée/);
 assert.match(written(videoFor(dead)),/suivez la consigne et le tempo de votre séance/i);
 const test1rm=EXERCISES.find(e=>e.id==='souleve-de-terre-test-1rm');
 assert.deepEqual([test1rm.defaultSets,test1rm.repScheme,test1rm.tempo,test1rm.rest,test1rm.gif],[5,'1-5','4010',180,'/media/ff7d82be3903075d.gif']);
 assert.deepEqual(test1rm.equipment,['barbell']); assert.equal(test1rm.bodyweight,false);
 assert.match(videoFor(test1rm).coaching.notice,/pas une charge maximale/);
 for(const id of ['leg-curl-debout','souleve-de-terre','souleve-de-terre-test-1rm']) assert.equal(videoFor(id).avoidSilentPreview,true);
 // Dernier lot ischios : trois clips reçus, accompagnés de réserves.
 const solo=EXERCISES.find(e=>e.id==='souleve-de-terre-roumain-unilateral');
 assert.deepEqual([solo.defaultSets,solo.repScheme,solo.tempo,solo.rest,solo.gif],[3,'10/côté','3011',75,'/media/e5532fe8fa9b40e9.gif']);
 assert.match(videoFor(solo).coaching.notice,/jambe libre part bien derrière/);
 assert.match(written(videoFor(solo)),/jambe d'appui|jambe libre/i);
 for(const id of ['souleve-de-terre-partiel','souleve-de-terre-partiel-prise-snatch']){
  const e=EXERCISES.find(x=>x.id===id);
  assert.equal(videoFor(e).avoidSilentPreview,true);
  assert.match(videoFor(e).coaching.notice,/sécurités/);
  assert.match(e.note,/Pause complète de 2 s/);
 }
 assert.match(videoFor('souleve-de-terre-partiel').coaching.notice,/coloration déborde sur l'avant des cuisses/);
 for(const id of ['souleve-de-terre-partiel','souleve-de-terre-partiel-prise-snatch']){
  const e=EXERCISES.find(x=>x.id===id);
  assert.deepEqual(e.equipment,['barbell'],id); assert.equal(e.bodyweight,false,id);
 }
 assert.match(videoFor('souleve-de-terre-partiel-prise-snatch').coaching.notice,/écartement de la prise/);
});
