import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {EXERCISES} from '../src/data/library.js';
import {videoFor} from '../src/data/exercise-videos.js';
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');

test('quadriceps : cinq clips raccordés, réserves écrites, GIF et prescriptions conservés',()=>{
  const groupes=[
    ['1795967368239','23b2a0a6737763e480ec964f21a79f60bf89960d733d91436bfd640fe087a75a',
      'presse-a-cuisses-pieds-hauts','/videos/presse-a-cuisses-pieds-hauts.mp4'],
    ['1795967386375','b381df5a388fbd396ecb9ec7df5be847da1f10015f4c64df502448a62f69aad4',
      'fentes-bulgares-halteres-pied-avant-sureleve','/videos/fentes-bulgares-halteres-pied-avant.mp4'],
    ['1795967505722','0e767754e6d0e3affb6a6d57a9ea17d5b5d45dca7d35177da8d6b7b5fb02d5cf',
      'back-squat-inertie-pause-complete','/videos/back-squat-inertie-pause-complete.mp4'],
    ['1795967671162','b272909365b1d5bcae9e4c4fbe08817799a0b70666e3aa664cf263ca2dd8de7f',
      'fentes-barre','/videos/fentes-barre.mp4'],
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
      assert.ok(readFileSync(root+ex.gif).length,`${root}${ex.gif}`);
    }
  }
  assert.equal(videoFor('front-squat'),null);
  assert.notEqual(videoFor('presse-a-cuisses-pieds-hauts').src,videoFor('leg-press').src);
  assert.notEqual(videoFor('drop-lunges-fentes-controlees').src,videoFor('drop-lunges-fentes-sautees-controlees').src);
});
