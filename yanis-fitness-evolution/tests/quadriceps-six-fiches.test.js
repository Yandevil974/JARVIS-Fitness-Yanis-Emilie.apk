import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {EXERCISES} from '../src/data/library.js';
import {videoFor} from '../src/data/exercise-videos.js';
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');

test('quadriceps : six clips raccordés, réserves écrites, GIF et prescriptions conservés',()=>{
  const groupes=[
    ['1795967368239','23b2a0a6737763e480ec964f21a79f60bf89960d733d91436bfd640fe087a75a',
      'presse-a-cuisses-pieds-hauts','/videos/presse-a-cuisses-pieds-hauts.mp4'],
    ['1795967386375','b381df5a388fbd396ecb9ec7df5be847da1f10015f4c64df502448a62f69aad4',
      'fentes-bulgares-halteres-pied-avant-sureleve','/videos/fentes-bulgares-halteres-pied-avant.mp4'],
    // Remplacés le 22/10/2026 : sécurités à hauteur de barre, fentes alternées montrées.
    ['1796037664277','ea0637ad4434958ed72903fdc14254ff82046c6ab4d2bc2baf4c8d598ca7cdec',
      'back-squat-inertie-pause-complete','/videos/back-squat-inertie-pause-complete.mp4'],
    ['1796037802777','a0870d40d8d0f8cf823bf4574b98f4414a3f5523992676eaaf063ad97e4eb823',
      'fentes-barre','/videos/fentes-barre.mp4'],
    ['1796037649754','38b3ad469db4ab17ff5f93ee334f9d58c31c8512692e74fab026c8b9f72561ce',
      'front-squat','/videos/front-squat.mp4'],
    ['1795967872017','b2adab9e965aab1cbf9deba391c505e8de6f1fe81d71832343dc10411cb20a67',
      'drop-lunges-fentes-controlees','/videos/drop-lunges-fentes-controlees.mp4'],
  ];
  for(const [source,hash,id,src] of groupes){
    assert.equal(sha(`../${source}.mp4`),hash,source);
    const ex=EXERCISES.find(e=>e.id===id);
    const video=videoFor(ex);
    assert.ok(ex,id);
    assert.ok(video,id);
    assert.equal(video.status,'coached',id);
    assert.equal(video.src,src,id);
    assert.ok(video.coaching.spoken && video.coaching.notice,id);
    assert.ok(video.coaching.notice.length>60,id);
    for(const root of ['public','release']){
      assert.equal(sha(root+video.src),hash,id+root);
      assert.ok(readFileSync(root+video.poster).length,root+video.poster);
      if (!videoFor(ex.id)) assert.ok(readFileSync(root + ex.gif).length);
    }
  }
  // Les six fiches du lot ont maintenant une vidéo : plus aucune sans clip.
  for(const id of ['front-squat','back-squat-inertie-pause-complete','fentes-barre',
                   'presse-a-cuisses-pieds-hauts','fentes-bulgares-halteres-pied-avant-sureleve',
                   'drop-lunges-fentes-controlees']){
    assert.ok(videoFor(id),id);
  }
  assert.notEqual(videoFor('presse-a-cuisses-pieds-hauts').src,videoFor('leg-press').src);
  assert.notEqual(videoFor('drop-lunges-fentes-controlees').src,videoFor('drop-lunges-fentes-sautees-controlees').src);
});
