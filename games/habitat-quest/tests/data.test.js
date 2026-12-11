const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '../../..');
const gameRoot = path.join(projectRoot, 'games', 'habitat-quest');
const source = fs.readFileSync(path.join(gameRoot, 'data.js'), 'utf8');
const context = vm.createContext({});
vm.runInContext(source + '\nglobalThis.__habitatQuest = { HABITATS, HABITATS_BY_ID, ANIMALS_BY_ID, HABITAT_MATCH_ANIMAL_IDS, HABITAT_MATCH_ANIMALS };', context);
const data = context.__habitatQuest;

function assertSquarePng(relativePath) {
  const filePath = path.resolve(gameRoot, relativePath);
  assert.ok(fs.existsSync(filePath), `Missing image: ${relativePath}`);
  const bytes = fs.readFileSync(filePath);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${relativePath} is not PNG`);
  assert.equal(bytes.readUInt32BE(16), bytes.readUInt32BE(20), `${relativePath} is not square`);
}

test('four habitat records point to square shared scene images', () => {
  assert.equal(data.HABITATS.length, 4);
  assert.deepEqual(Array.from(data.HABITATS, habitat => habitat.id).sort(), ['grassland', 'ocean', 'polar', 'rainforest']);
  for (const habitat of data.HABITATS) assertSquarePng(habitat.image);
});

test('habitat matching only uses animals with one habitat assignment', () => {
  assert.equal(data.HABITAT_MATCH_ANIMALS.length, 15);
  assert.deepEqual(
    Array.from(data.HABITAT_MATCH_ANIMALS, animal => animal.id).sort(),
    Array.from(data.HABITAT_MATCH_ANIMAL_IDS).sort()
  );
  for (const animal of data.HABITAT_MATCH_ANIMALS) {
    assert.equal(animal.habitats.length, 1, `${animal.name} should have one matching habitat`);
    assertSquarePng(animal.image);
  }
  for (const id of ['frog', 'crocodile', 'elephant', 'butterfly']) {
    assert.ok(!data.HABITAT_MATCH_ANIMAL_IDS.includes(id), `${id} should stay out of the matching pool`);
  }
});

test('all habitat scene variants from the generated sheet exist as square PNGs', () => {
  for (const habitat of ['grassland', 'rainforest', 'polar', 'ocean']) {
    for (let variant = 1; variant <= 4; variant++) {
      assertSquarePng(`../../data/images/habitats/${habitat}-${String(variant).padStart(2, '0')}.png`);
    }
  }
});

test('Tiger has a shared portrait for Mystery Animal', () => {
  assertSquarePng(data.ANIMALS_BY_ID.tiger.image);
});
