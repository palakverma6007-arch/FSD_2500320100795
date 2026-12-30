// Assignment 2 - Library Management System
// Run with: node Assignment-2.js (Express required)
// This learning project stores records in memory for the current server session.
const express = require('express');

const CATEGORIES = ['Fiction', 'Science', 'Technology', 'History', 'Biography', 'Other'];
const STATUSES = ['Available', 'Issued'];

const PAGE = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BookNest | Library Management</title>
<style>
:root{--ink:#162b35;--muted:#62747e;--paper:#f5f7f3;--white:#fff;--green:#127c72;--dark:#0c514b;--border:#dce5e3}
*{box-sizing:border-box} body{font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin:0;background:var(--paper);color:var(--ink)}
header{background:linear-gradient(115deg,#183b3d,#0e6158);padding:34px 5% 50px;color:#fff}
header .brand{font-weight:750;letter-spacing:1px;font-size:1rem;color:#a6efda} h1{margin:15px 0 6px;font-size:clamp(1.9rem,4vw,3rem);letter-spacing:-1px} header p{margin:0;max-width:48rem;color:#e0eee8;line-height:1.5}
main{max-width:1180px;margin:-24px auto 35px;padding:0 20px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px}
.stat,.panel{background:white;border:1px solid var(--border);border-radius:16px;box-shadow:0 6px 25px #17483e0b}.stat{padding:17px 20px}
.stat span{font-size:.85rem;color:var(--muted);font-weight:600}.stat strong{display:block;font-size:1.9rem;margin-top:5px;color:var(--dark)}
.grid{display:grid;grid-template-columns:340px 1fr;gap:24px;align-items:start}.panel{padding:24px;min-width:0}.panel h2{font-size:1.35rem;margin:0 0 6px}.subtitle{font-size:.88rem;color:var(--muted);margin:0 0 20px}
label{display:block;font-size:.82rem;font-weight:650;margin:12px 0 6px}input,select{width:100%;padding:11px;border-radius:9px;border:1px solid #d0ddda;background:#fbfcfa;color:var(--ink);font:inherit}
input:focus,select:focus,button:focus-visible{outline:3px solid #8ddbd2;outline-offset:2px}.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
button{cursor:pointer;border:0;border-radius:9px;font:inherit;font-size:.86rem;font-weight:650;padding:10px 13px}button:disabled{opacity:.55;cursor:not-allowed}
.primary{background:var(--green);color:white}.primary:hover{background:var(--dark)}.secondary{background:#e7f1ef;color:var(--dark)}.danger{background:#fff0ef;color:#ad3434}
.actions{display:flex;gap:9px;margin-top:20px}.actions .primary{flex:1}.filters{display:grid;grid-template-columns:1fr 145px;gap:10px;margin-bottom:15px}
.notice{min-height:1.5em;font-size:.85rem;font-weight:600;margin:12px 0 0;color:var(--dark)}.notice.error{color:#ad3434}
.table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;font-size:.85rem;min-width:590px;text-align:left}th{text-transform:uppercase;font-size:.69rem;letter-spacing:.7px;color:var(--muted);background:#f1f5f3;padding:12px 10px;white-space:nowrap}
td{padding:14px 10px;border-bottom:1px solid #edf1ef;vertical-align:middle}td.title-cell{font-weight:700}td:last-child{white-space:nowrap}
td button{padding:7px 9px;margin-right:5px;font-size:.75rem}.badge{display:inline-block;white-space:nowrap;padding:5px 8px;border-radius:20px;background:#e5f8ef;color:#156444;font-size:.7rem;font-weight:700}.badge.issued{color:#875b05;background:#fff3d8}
.empty{text-align:center;padding:30px;color:var(--muted)}footer{max-width:1180px;margin:0 auto;padding:0 20px 25px;color:var(--muted);font-size:.8rem}
@media(max-width:800px){.grid{grid-template-columns:1fr}.panel{padding:18px}.stat{padding:13px}.stat strong{font-size:1.5rem}}
@media(max-width:430px){main{padding:0 12px}.stats{gap:7px}.stat span{font-size:.68rem}.filters{grid-template-columns:1fr}.stat{padding:9px}}
</style>
</head>
<body>
<header><div class="brand">BOOKNEST · CATALOG</div><h1>Library Management System</h1><p>Manage your book collection, keep track of availability, and update records from one simple workspace.</p></header>
<main>
<section class="stats" aria-label="Library overview">
<div class="stat"><span>Total books</span><strong id="total">0</strong></div>
<div class="stat"><span>Available</span><strong id="available">0</strong></div>
<div class="stat"><span>Issued</span><strong id="issued">0</strong></div>
</section>
<div class="grid">
<section class="panel">
<h2 id="form-heading">Add a book</h2><p class="subtitle">Enter the details to build your collection.</p>
<form id="book-form">
<label for="title">Book title</label><input id="title" name="title" required maxlength="120" placeholder="e.g. The Great Gatsby">
<label for="author">Author</label><input id="author" name="author" required maxlength="120" placeholder="Author name">
<div class="row">
<div><label for="category">Category</label><select id="category" name="category"><option>Fiction</option><option>Science</option><option>Technology</option><option>History</option><option>Biography</option><option>Other</option></select></div>
<div><label for="year">Publication year</label><input id="year" name="year" type="number" min="1" required placeholder="2024"></div>
</div>
<label for="status">Availability</label><select id="status" name="status"><option>Available</option><option>Issued</option></select>
<div class="actions"><button type="submit" class="primary" id="save-button">Add book</button><button type="button" class="secondary" id="cancel-button" hidden>Cancel</button></div>
<p class="notice" id="notice" role="status" aria-live="polite"></p>
</form>
</section>
<section class="panel">
<h2>Book collection</h2><p class="subtitle">Search, edit or remove books from the catalog.</p>
<div class="filters"><input type="search" id="search" aria-label="Search books" placeholder="Search title or author…"><select id="category-filter" aria-label="Filter category"><option value="">All categories</option><option>Fiction</option><option>Science</option><option>Technology</option><option>History</option><option>Biography</option><option>Other</option></select></div>
<div class="table-wrap"><table><thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Year</th><th>Status</th><th>Actions</th></tr></thead><tbody id="book-list"></tbody></table></div>
<p id="empty" class="empty" hidden>No matching books. Add a book or change your search.</p>
</section>
</div>
</main>
<footer>Assignment 2 · HTML, CSS, JavaScript, Node.js &amp; Express.js · Data is stored for the current server session only.</footer>
<script>
'use strict';
const $ = (id) => document.getElementById(id);
let books = [];
let editingId = null;
$('year').max = new Date().getFullYear();
function showNotice(text, error) {
  $('notice').textContent = text;
  $('notice').classList.toggle('error', !!error);
}
async function request(path, options) {
  const response = await fetch(path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Request failed');
  return body;
}
async function loadBooks() {
  books = await request('/books');
  render();
}
function render() {
  $('total').textContent = books.length;
  $('available').textContent = books.filter(book => book.status === 'Available').length;
  $('issued').textContent = books.filter(book => book.status === 'Issued').length;
  const q = $('search').value.trim().toLowerCase();
  const cat = $('category-filter').value;
  const visible = books.filter(book => (!cat || book.category === cat) &&
    (book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q)));
  const body = $('book-list');
  body.replaceChildren();
  $('empty').hidden = visible.length !== 0;
  for (const book of visible) {
    const tr = document.createElement('tr');
    for (const key of ['title', 'author', 'category', 'year', 'status']) {
      const td = document.createElement('td');
      if (key === 'title') td.className = 'title-cell';
      if (key === 'status') {
        const badge = document.createElement('span');
        badge.className = 'badge' + (book.status === 'Issued' ? ' issued' : '');
        badge.textContent = book[key];
        td.appendChild(badge);
      } else {
        td.textContent = book[key];
      }
      tr.appendChild(td);
    }
    const td = document.createElement('td');
    const edit = document.createElement('button');
    edit.type = 'button'; edit.className = 'secondary'; edit.textContent = 'Edit';
    edit.addEventListener('click', () => startEdit(book));
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'danger'; del.textContent = 'Delete';
    del.addEventListener('click', () => deleteBook(book));
    td.append(edit, del); tr.appendChild(td); body.appendChild(tr);
  }
}
function startEdit(book) {
  editingId = book.id;
  for (const key of ['title', 'author', 'category', 'year', 'status']) $(key).value = book[key];
  $('form-heading').textContent = 'Edit book';
  $('save-button').textContent = 'Save changes';
  $('cancel-button').hidden = false;
  showNotice('Editing book #' + book.id, false);
  $('title').focus();
}
function resetForm() {
  editingId = null; $('book-form').reset();
  $('form-heading').textContent = 'Add a book';
  $('save-button').textContent = 'Add book';
  $('cancel-button').hidden = true;
}
async function deleteBook(book) {
  if (!confirm('Delete "' + book.title + '" from the library?')) return;
  try {
    await request('/books/' + book.id, {method: 'DELETE'});
    if (editingId === book.id) resetForm();
    await loadBooks(); showNotice('Book deleted successfully.', false);
  } catch (error) { showNotice(error.message, true); }
}
$('book-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = {};
  for (const key of ['title', 'author', 'category', 'year', 'status']) data[key] = $(key).value;
  data.year = Number(data.year);
  const id = editingId;
  $('save-button').disabled = true;
  try {
    await request(id ? '/books/' + id : '/books', {
      method: id ? 'PUT' : 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });
    resetForm(); await loadBooks(); showNotice(id ? 'Book updated successfully.' : 'Book added successfully.', false);
  } catch (error) { showNotice(error.message, true); }
  finally { $('save-button').disabled = false; }
});
$('cancel-button').addEventListener('click', () => { resetForm(); showNotice('', false); });
$('search').addEventListener('input', render);
$('category-filter').addEventListener('change', render);
loadBooks().catch(error => showNotice(error.message, true));
</script>
</body>
</html>`;

function createApp(initialBooks = [
  {id: 1, title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', year: 1988, status: 'Available'},
  {id: 2, title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Science', year: 1988, status: 'Available'},
  {id: 3, title: 'Clean Code', author: 'Robert C. Martin', category: 'Technology', year: 2008, status: 'Issued'}
]) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  let books = initialBooks.map(book => ({ ...book }));
  let nextId = Math.max(0, ...books.map(book => book.id)) + 1;
  function validateBook(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return {error: 'Provide a JSON book object.'};
    const { title, author, category, year, status } = body;
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 120 ||
        typeof author !== 'string' || !author.trim() || author.trim().length > 120)
      return {error: 'Title and author are required (1–120 characters).'};
    if (!CATEGORIES.includes(category)) return {error: 'Choose a valid category.'};
    if (!Number.isInteger(year) || year < 1 || year > new Date().getFullYear()) return {error: 'Enter a valid publication year.'};
    if (!STATUSES.includes(status)) return {error: 'Choose Available or Issued.'};
    return {book: {title: title.trim(), author: author.trim(), category, year, status}};
  }
  app.get('/', (_req, res) => res.type('html').send(PAGE));
  app.get('/books', (_req, res) => res.json(books));
  app.post('/books', (req, res) => {
    const checked = validateBook(req.body);
    if (checked.error) return res.status(400).json({error: checked.error});
    const book = {id: nextId++, ...checked.book};
    books.push(book);
    return res.status(201).json(book);
  });
  app.put('/books/:id', (req, res) => {
    const index = books.findIndex(book => String(book.id) === req.params.id);
    if (index < 0) return res.status(404).json({error: 'Book not found.'});
    const checked = validateBook(req.body);
    if (checked.error) return res.status(400).json({error: checked.error});
    books[index] = {id: books[index].id, ...checked.book};
    return res.json(books[index]);
  });
  app.delete('/books/:id', (req, res) => {
    const index = books.findIndex(book => String(book.id) === req.params.id);
    if (index < 0) return res.status(404).json({error: 'Book not found.'});
    const [deleted] = books.splice(index, 1);
    return res.json({message: 'Book deleted.', book: deleted});
  });
  app.use((_req, res) => res.status(404).json({error: 'Route not found.'}));
  app.use((error, _req, res, _next) => {
    if (error.status === 400 || error.status === 413) return res.status(error.status).json({error: 'Invalid request body.'});
    console.error(error);
    return res.status(500).json({error: 'Internal server error.'});
  });
  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3002;
  createApp().listen(port, () => console.log('BookNest: http://localhost:' + port));
}
module.exports = { createApp };
