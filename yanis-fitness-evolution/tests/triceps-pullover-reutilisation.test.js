import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {EXERCISES} from '../src/data/library.js';
import {videoFor} from '../src/data/exercise-videos.js';

// Doc 109 : la consigne lue est courte (10 s). Les repères de technique et les
// réserves sur le clip vivent désormais dans les textes écrits de la fiche.
const written = (v) => [v.coaching.title, v.coaching.handCue, v.coaching.movementCue, v.coaching.notice].filter(Boolean).join(" ");

const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
test('extensions EZ + pullover : même geste et vidéo existante, prescription propre et GIF préservé',()=>{
 const exercise=id=>EXERCISES.find(e=>e.id===id);
 const a=exercise('extensions-triceps-barre-ez-pullover');
 const b=exercise('extensions-triceps-pullover-barre-ez');
 assert.deepEqual([a.gif,a.equipment,a.tempo],[b.gif,b.equipment,b.tempo]);
 assert.deepEqual([a.defaultSets,a.repScheme,a.tempo,a.rest],[3,'10-12','3010',75]);
 assert.deepEqual([b.defaultSets,b.repScheme,b.tempo,b.rest],[3,'8-10','3010',75]);
 const actual=videoFor(a),old=videoFor(b);
 assert.equal(actual.src,old.src);assert.equal(actual.poster,old.poster);assert.equal(actual.status,'coached');
 assert.match(actual.coaching.notice,/cou/);assert.match(written(actual),/prescription|arc derrière la tête/);assert.match(written(actual),/prescription|arc derrière la tête/);
 assert.equal(hash('public'+actual.src),hash('release'+actual.src));
 assert.equal(hash('public'+actual.poster),hash('release'+actual.poster));
 if (existsSync('public'+a.gif)) assert.equal(hash('public'+a.gif),hash('release'+a.gif));
 // #15 a reçu son clip le 22/10/2026 (1796042096774.mp4).
 assert.equal(videoFor('extensions-triceps-halteres-plat').status,'coached','#15');
 // #11, le décliné prise serrée et la poulie ont reçu leurs clips le 22/10/2026.
 for(const id of ['extensions-triceps-halteres-incline','developpe-couche-decline-prise-serree','extensions-triceps-poulie']) assert.equal(videoFor(id).status,'coached',id);
 // Les fentes contrôlées ont reçu leur clip le 29/11/2026 ; le geste sauté garde le sien.
 assert.equal(videoFor('drop-lunges-fentes-controlees').status,'coached');
});
