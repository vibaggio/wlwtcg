'use strict';
// Inclui os testes independentes do motor na mesma rotina que valida a coleção.
require('../pantanal/campo.test.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

test('O treino é carregado no lobby e a mesa tem todos os recursos locais', () => {
  const index = read('index.html');
  const entry = index.indexOf('src="field-training.js?');
  assert.ok(entry > 0 && entry < index.indexOf('src="field-notebook.js?'));
  assert.doesNotMatch(index, /src="pantanal\//);
  const board = read('pantanal.html');
  assert.match(board, /modo=caderno&amp;treino=pantanal/);
  const files = [...board.matchAll(/(?:src|href)="((?:pantanal\/|card-studio\.)[^"?]+)\?v=[^"]+"/g)];
  assert.ok(files.length > 0);
  for (const [, file] of files) assert.ok(read(file).length, file);
  assert.ok(board.indexOf('src="pantanal/campo.js') < board.indexOf('src="pantanal/mesa.js'));
});
