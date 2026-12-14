'use strict';
// Notes 核心场景 S01-S04 切片测试：覆盖单一大代码片 slice-01-full-notes-plugin 的全部 UT/ST ID。
// 本文件与 logos/changes/supplement-specs-malp/TEST_SLICE_MANIFEST.json 中的 owned_test_ids 严格对齐。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { reported } = require('./reporter.cjs');
const { createBackend } = require('../src/backend.cjs');
const { fixture: uiFixture, createDocument, flush, click } = require('./ui-fixture.cjs');

const loadActivate = () => import('../src/main.js').then(module => module.activate);

function backendFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-slice-'));
  const directory = path.join(root, 'data');
  const controller = new AbortController();
  const handlers = new Map(), cleanups = [], toolFactories = [], instructions = [], events = [];
  const ctx = {
    manifest: { id: 'notes' },
    directory: path.join(root, 'code'),
    dataDirectory: directory,
    signal: controller.signal,
    cleanup(fn) { cleanups.push(fn); },
    handle(name, handler) { handlers.set(name, handler); return () => handlers.delete(name); },
    registerInstructions(contribution) { instructions.push(contribution); return () => {}; },
    registerTools(contribution) { toolFactories.push(contribution); return () => {}; },
    inference: { catalog: async () => ({ slots: {}, models: [] }), complete: async () => { throw new Error('no model'); } },
    events: { emit(topic, data) { events.push({ topic, data }); } },
    learning: { directory: root },
  };
  createBackend(ctx);
  return {
    root, directory, ctx, controller, handlers, events,
    call(name, input = {}) {
      const handler = handlers.get(name);
      assert.ok(handler, `Missing operation: ${name}`);
      return handler(input);
    },
    close() { for (const fn of cleanups.splice(0)) fn(); fs.rmSync(root, { recursive: true, force: true }); },
  };
}

const fire = (document, target, type) => target.dispatchEvent(new document.defaultView.Event(type, { bubbles: true }));
function fireKey(document, target, type, options = {}) {
  const event = new document.defaultView.Event(type, { bubbles: true, cancelable: true });
  Object.assign(event, options);
  target.dispatchEvent(event);
}

function titlesOf(f) {
  return [...f.app.querySelectorAll('.nt-item-title')].map(node => node.textContent);
}
function tagButton(f, tag) {
  return [...f.app.querySelectorAll('.nt-tag')].find(button => button.getAttribute('aria-label') === tag);
}
function saveStateOf(f) {
  return f.app.querySelector('.nt-save-state')?.textContent ?? '';
}

async function createNoteUI(f, document, { title, body, tags }) {
  click(f.app, 'New note');
  await flush();
  await flush();
  const area = f.app.querySelector('.nt-editor-textarea');
  assert.ok(area, 'Editor textarea must appear after New note.');
  area.value = body;
  fire(document, area, 'input');
  await flush();
  if (title !== undefined) {
    const titleInput = f.app.querySelector('.nt-title');
    assert.ok(titleInput, 'Title input missing.');
    titleInput.value = title;
    fire(document, titleInput, 'input');
    await flush();
  }
  if (tags !== undefined) {
    const tagsInput = f.app.querySelector('.nt-tags-input');
    assert.ok(tagsInput, 'Tags input missing.');
    tagsInput.value = tags;
    fire(document, tagsInput, 'input');
    await flush();
  }
  click(f.app, 'Save');
  await flush();
  await flush();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S01 创建笔记 — UT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'UT-S01-01', 'create_note 成功创建并持久化', async () => {
  const h = backendFixture();
  try {
    const created = await h.call('create_note', { title: '会议纪要', body: '讨论 Q1 roadmap', tags: ['#工作'] });
    assert.ok(created.note.id);
    assert.equal(created.note.title, '会议纪要');
    assert.equal(created.note.body, '讨论 Q1 roadmap');
    assert.deepEqual(created.note.tags, ['#工作']);
    assert.ok(created.note.created_at);
    assert.equal(created.note.created_at, created.note.updated_at);
    const raw = fs.readFileSync(path.join(h.directory, 'notes.jsonl'), 'utf8').trim().split('\n');
    assert.equal(raw.length, 1);
    const row = JSON.parse(raw[0]);
    assert.equal(row.title, '会议纪要');
    assert.deepEqual(row.tags, ['#工作']);
  } finally { h.close(); }
});

reported(test, 'UT-S01-02', 'create_note 拒绝空标题', async () => {
  const h = backendFixture();
  try {
    await assert.rejects(() => h.call('create_note', { title: '   ', body: '内容' }), /title|标题|blank|empty/i);
    const listed = await h.call('list_notes');
    assert.equal(listed.notes.length, 0);
  } finally { h.close(); }
});

reported(test, 'UT-S01-03', 'create_note 截断超长标题', async () => {
  const h = backendFixture();
  try {
    const long = 'x'.repeat(201);
    const created = await h.call('create_note', { title: long, body: 'body', tags: [] });
    assert.equal(created.note.title.length, 200);
    const listed = await h.call('list_notes');
    assert.equal(listed.notes[0].title.length, 200);
  } finally { h.close(); }
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S02 编辑保存笔记 — UT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'UT-S02-01', 'update_note 更新正文并推进时间', async () => {
  const h = backendFixture();
  try {
    const created = await h.call('create_note', { title: 'A', body: 'old', tags: [] });
    await new Promise(r => setTimeout(r, 5));
    const updated = await h.call('update_note', { id: created.note.id, body: '新增行动计划' });
    assert.equal(updated.note.body, '新增行动计划');
    assert.ok(updated.note.updated_at > created.note.updated_at, 'updated_at must advance after content change');
  } finally { h.close(); }
});

reported(test, 'UT-S02-02', 'update_note 拒绝空标题', async () => {
  const h = backendFixture();
  try {
    const created = await h.call('create_note', { title: 'A', body: 'body', tags: [] });
    await assert.rejects(() => h.call('update_note', { id: created.note.id, title: '' }), /title|标题|blank|empty/i);
    const listed = await h.call('list_notes');
    assert.equal(listed.notes[0].title, 'A');
  } finally { h.close(); }
});

reported(test, 'UT-S02-03', '自动保存防抖只触发一次写入', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx, { autosaveDelayMs: 50 });
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'Auto', body: 'initial', tags: [] });
  const beforeUpdates = f.store.calls.filter(([op]) => op === 'notes.update').length;

  const area = f.app.querySelector('.nt-editor-textarea');
  area.value = 'initial 1';
  fire(document, area, 'input');
  await flush();
  area.value = 'initial 1 2';
  fire(document, area, 'input');
  await flush();
  area.value = 'initial 1 2 3';
  fire(document, area, 'input');
  await flush();

  // 等待防抖到期后至多一次写入
  await new Promise(r => setTimeout(r, 120));
  await flush();
  const afterUpdates = f.store.calls.filter(([op]) => op === 'notes.update').length;
  assert.equal(afterUpdates - beforeUpdates, 1, '连续输入应在防抖后只触发一次 update');
  assert.equal(saveStateOf(f), 'Saved');
  f.dispose();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S03 按标签浏览 — UT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'UT-S03-01', 'filter_notes_by_tag 返回匹配笔记', async () => {
  const h = backendFixture();
  try {
    for (const title of ['W1', 'W2', 'W3']) await h.call('create_note', { title, body: 'body', tags: ['#工作'] });
    for (const title of ['O1', 'O2']) await h.call('create_note', { title, body: 'body', tags: ['#学习'] });
    const filtered = await h.call('filter_notes_by_tag', { tag: '#工作' });
    assert.equal(filtered.notes.length, 3);
    assert.ok(filtered.notes.every(note => note.tags.includes('#工作')));
  } finally { h.close(); }
});

reported(test, 'UT-S03-02', 'get_all_tags 统计正确', async () => {
  const h = backendFixture();
  try {
    for (const title of ['W1', 'W2', 'W3']) await h.call('create_note', { title, body: 'body', tags: ['#工作'] });
    await h.call('create_note', { title: 'S1', body: 'body', tags: ['#学习'] });
    const { tags } = await h.call('get_all_tags');
    const work = tags.find(t => t.tag === '#工作');
    const study = tags.find(t => t.tag === '#学习');
    assert.ok(work);
    assert.equal(work.count, 3);
    assert.ok(study);
    assert.equal(study.count, 1);
  } finally { h.close(); }
});

reported(test, 'UT-S03-03', 'filter_notes_by_tag 无匹配返回空数组', async () => {
  const h = backendFixture();
  try {
    await h.call('create_note', { title: 'A', body: 'body', tags: ['#工作'] });
    const filtered = await h.call('filter_notes_by_tag', { tag: '#学习' });
    assert.deepEqual(filtered.notes, []);
  } finally { h.close(); }
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S04 删除笔记 — UT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'UT-S04-01', 'delete_note 成功删除', async () => {
  const h = backendFixture();
  try {
    const created = await h.call('create_note', { title: 'A', body: 'body', tags: [] });
    const deleted = await h.call('delete_note', { id: created.note.id });
    assert.equal(deleted.deleted, true);
    const listed = await h.call('list_notes');
    assert.equal(listed.notes.length, 0);
  } finally { h.close(); }
});

reported(test, 'UT-S04-02', 'delete_note 后标签计数更新', async () => {
  const h = backendFixture();
  try {
    const notes = [];
    for (const title of ['A', 'B', 'C']) notes.push((await h.call('create_note', { title, body: 'body', tags: ['#工作'] })).note);
    const before = await h.call('get_all_tags');
    assert.equal(before.tags.find(t => t.tag === '#工作').count, 3);
    await h.call('delete_note', { id: notes[1].id });
    const after = await h.call('get_all_tags');
    assert.equal(after.tags.find(t => t.tag === '#工作').count, 2);
  } finally { h.close(); }
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S01 创建笔记 — ST
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'ST-S01-01', '主窗口新建笔记并保存', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: '会议纪要', body: '讨论 Q1 roadmap', tags: '#工作' });
  assert.deepEqual(titlesOf(f), ['会议纪要']);
  assert.equal(saveStateOf(f), 'Saved');

  const workTag = tagButton(f, '#工作');
  assert.ok(workTag, 'Tag cloud must show #工作');
  assert.match(workTag.textContent, /#工作 \(1\)/);
  f.dispose();
});

reported(test, 'ST-S01-02', '新建空笔记不保存', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  click(f.app, 'New note');
  await flush();
  await flush();
  click(f.app, 'Save');
  await flush();
  await flush();

  const error = f.app.querySelector('.nt-editor-error')?.textContent ?? '';
  assert.match(error, /标题不能为空/);
  assert.deepEqual(titlesOf(f), []);
  f.dispose();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S02 编辑保存笔记 — ST
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'ST-S02-01', '手动保存编辑内容', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'Plan', body: 'old body', tags: [] });
  const beforeUpdated = f.store.state.notes[0].updated_at;
  await new Promise(r => setTimeout(r, 5));

  const area = f.app.querySelector('.nt-editor-textarea');
  area.value = 'old body\n新增行动计划';
  fire(document, area, 'input');
  await flush();
  fireKey(document, f.app.querySelector('.nt-editor'), 'keydown', { ctrlKey: true, key: 's' });
  await flush();
  await flush();

  assert.equal(saveStateOf(f), 'Saved');
  assert.ok(f.store.state.notes[0].updated_at > beforeUpdated, 'List updated time must refresh after save');
  f.dispose();
});

reported(test, 'ST-S02-02', '自动保存生效', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx, { autosaveDelayMs: 50 });
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'Auto', body: 'old', tags: [] });
  const area = f.app.querySelector('.nt-editor-textarea');
  area.value = 'old auto saved';
  fire(document, area, 'input');
  await flush();

  assert.equal(saveStateOf(f), 'Unsaved');
  await new Promise(r => setTimeout(r, 120));
  await flush();

  assert.equal(saveStateOf(f), 'Saved');
  assert.equal(f.store.state.notes[0].body, 'old auto saved');
  f.dispose();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S03 按标签浏览 — ST
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'ST-S03-01', '点击标签筛选', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'W1', body: 'body', tags: '#工作' });
  await createNoteUI(f, document, { title: 'W2', body: 'body', tags: '#工作' });
  await createNoteUI(f, document, { title: 'S1', body: 'body', tags: '#学习' });

  tagButton(f, '#工作').click();
  await flush();
  assert.deepEqual(titlesOf(f).sort(), ['W1', 'W2']);
  assert.ok(tagButton(f, '#工作').classList.contains('nt-tag-active'));
  f.dispose();
});

reported(test, 'ST-S03-02', '清除标签筛选', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'W1', body: 'body', tags: '#工作' });
  await createNoteUI(f, document, { title: 'S1', body: 'body', tags: '#学习' });
  tagButton(f, '#工作').click();
  await flush();
  assert.deepEqual(titlesOf(f), ['W1']);

  tagButton(f, '全部').click();
  await flush();
  assert.deepEqual(titlesOf(f).sort(), ['S1', 'W1']);
  f.dispose();
});

reported(test, 'ST-S03-03', '无匹配标签空态', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'W1', body: 'body', tags: '#工作' });
  // 创建一条 #学习 笔记后再删除它，使 #学习 在标签云中保留为计数 0。
  await createNoteUI(f, document, { title: 'Study', body: 'body', tags: '#学习' });
  click(f.app, 'Delete');
  await flush();
  click(document.querySelector('[role="dialog"]'), 'Delete note');
  await flush();
  await flush();

  const studyButton = tagButton(f, '#学习');
  assert.ok(studyButton, 'Zero-count tag must remain in the tag cloud');
  assert.match(studyButton.textContent, /#学习 \(0\)/);
  studyButton.click();
  await flush();

  assert.deepEqual(titlesOf(f), []);
  const empty = f.app.querySelector('.nt-empty')?.textContent ?? '';
  assert.match(empty, /No notes match|filters/);
  assert.ok([...f.app.querySelectorAll('button')].some(b => (b.getAttribute('aria-label') || b.textContent) === 'New note'), 'Empty state must keep New note entry');
  f.dispose();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// S04 删除笔记 — ST
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

reported(test, 'ST-S04-01', '确认删除笔记', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'Keep', body: 'body', tags: [] });
  await createNoteUI(f, document, { title: 'Work', body: 'body', tags: '#工作' });
  await createNoteUI(f, document, { title: 'DeleteMe', body: 'body', tags: '#工作' });

  // 选中 DeleteMe
  const item = [...f.app.querySelectorAll('.nt-item')].find(node => node.querySelector('.nt-item-title')?.textContent === 'DeleteMe');
  item.querySelector('.nt-item-title').click();
  await flush();

  click(f.app, 'Delete');
  await flush();
  const dialog = document.querySelector('[role="dialog"]');
  assert.ok(dialog);
  click(dialog, 'Delete note');
  await flush();
  await flush();

  assert.ok(!titlesOf(f).includes('DeleteMe'));
  assert.equal(tagButton(f, '#工作').textContent.match(/\d+/)[0], '1', 'Tag count must decrease by 1');
  assert.ok(titlesOf(f).includes('Work'));
  f.dispose();
});

reported(test, 'ST-S04-02', '取消删除笔记', async () => {
  const document = createDocument();
  const f = uiFixture(document);
  const activate = await loadActivate();
  activate(f.ctx);
  f.mount();
  await flush();

  await createNoteUI(f, document, { title: 'CancelMe', body: 'body', tags: [] });
  click(f.app, 'Delete');
  await flush();
  const dialog = document.querySelector('[role="dialog"]');
  assert.ok(dialog);
  click(dialog, 'Cancel');
  await flush();
  await flush();

  assert.deepEqual(titlesOf(f), ['CancelMe']);
  f.dispose();
});
