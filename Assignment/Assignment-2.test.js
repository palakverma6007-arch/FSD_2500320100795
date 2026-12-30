const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./Assignment-2');

async function withApp(run) {
  const server = createApp([]).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => server.once('listening', resolve).once('error', reject));
  const base = 'http://127.0.0.1:' + server.address().port;
  try { await run(base); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
const valid = {title:'Algorithms',author:'Sample Author',category:'Technology',year:2020,status:'Available'};
const json = (method, data) => ({method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)});

test('serves HTML interface with all CRUD actions', () => withApp(async base => {
  const response = await fetch(base + '/');
  assert.equal(response.status, 200);
  const page = await response.text();
  assert.match(page, /Library Management System/);
  assert.match(page, /id="book-form"/);
  assert.match(page, /method: 'DELETE'/);
  assert.match(page, /method: id \? 'PUT' : 'POST'/);
  assert.match(page, /request\('\/books'\)/);
}));
test('performs GET, POST, PUT and DELETE through HTTP API', () => withApp(async base => {
  assert.deepEqual(await (await fetch(base + '/books')).json(), []);
  let res = await fetch(base + '/books', json('POST', valid));
  assert.equal(res.status, 201);
  const added = await res.json();
  assert.equal(added.id, 1);
  res = await fetch(base + '/books/' + added.id, json('PUT', {...valid,status:'Issued'}));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'Issued');
  const list = await (await fetch(base + '/books')).json();
  assert.equal(list.length, 1);
  assert.equal(list[0].status, 'Issued');
  res = await fetch(base + '/books/' + added.id,{method:'DELETE'});
  assert.equal(res.status, 200);
  assert.deepEqual(await (await fetch(base + '/books')).json(), []);
}));
test('validates fields and returns 404 for absent books', () => withApp(async base => {
  let res = await fetch(base + '/books', json('POST',{...valid,title:''}));
  assert.equal(res.status, 400);
  res = await fetch(base + '/books', json('POST',{...valid,status:'Unknown'}));
  assert.equal(res.status, 400);
  res = await fetch(base + '/books/999', json('PUT',valid));
  assert.equal(res.status, 404);
  res = await fetch(base + '/books/999',{method:'DELETE'});
  assert.equal(res.status, 404);
}));
test('malformed JSON and unknown routes return proper errors', () => withApp(async base => {
  const res = await fetch(base + '/books',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
  assert.equal(res.status, 400);
  assert.equal((await fetch(base + '/missing')).status,404);
}));
