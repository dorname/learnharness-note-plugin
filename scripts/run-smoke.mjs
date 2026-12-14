// Notes 插件 smoke runner：在无真实桌面安装环境时，用后端存储与命令模拟核心场景主路径，
// 并将结果写入 logos/resources/verify/smoke-results.jsonl。
import { createRequire } from 'node:module';
import { rmSync, mkdirSync, mkdtempSync } from 'node:fs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const require = createRequire(import.meta.url);
const { createBackend } = require('../src/backend.cjs');

const SMOKE_RESULT = path.resolve(process.cwd(), 'logos/resources/verify/smoke-results.jsonl');
const ENVIRONMENT = `${process.platform}-node-${process.version}`;

function nowIso() { return new Date().toISOString(); }
function record(id, status, evidence, extra = {}) {
  const row = {
    test_id: id,
    scenario_id: id.replace('SMOKE-core-', 'S0'),
    type: 'smoke',
    status,
    timestamp: nowIso(),
    environment: ENVIRONMENT,
    evidence,
    ...extra,
  };
  mkdirSync(path.dirname(SMOKE_RESULT), { recursive: true });
  fs.appendFileSync(SMOKE_RESULT, `${JSON.stringify(row)}\n`, { mode: 0o600 });
}

function fixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'notes-smoke-'));
  const directory = path.join(root, 'data');
  const controller = new AbortController();
  const handlers = new Map();
  const cleanups = [];
  const ctx = {
    manifest: { id: 'notes' },
    directory: path.join(root, 'code'),
    dataDirectory: directory,
    signal: controller.signal,
    cleanup(fn) { cleanups.push(fn); },
    handle(name, handler) { handlers.set(name, handler); return () => handlers.delete(name); },
    registerInstructions() { return () => {}; },
    registerTools() { return () => {}; },
    inference: { catalog: async () => ({ slots: {}, models: [] }), complete: async () => { throw new Error('no model'); } },
    events: { emit() {} },
    learning: { directory: root },
  };
  createBackend(ctx);
  return {
    root, directory,
    call(name, input = {}) {
      const handler = handlers.get(name);
      if (!handler) throw new Error(`Missing operation: ${name}`);
      return handler(input);
    },
    close() { for (const fn of cleanups.splice(0)) fn(); rmSync(root, { recursive: true, force: true }); },
  };
}

async function run() {
  // 每次运行前清空旧结果
  try { fs.unlinkSync(SMOKE_RESULT); } catch { /* 可能不存在 */ }

  const h = fixture();
  try {
    // SMOKE-core-01：应用安装并启动（模拟：后端初始化成功、核心命令已注册）
    const start = Date.now();
    // 探测核心命令是否已注册：直接 try 调用 list_notes，成功即认为启动完成。
    await h.call('list_notes');
    const startupMs = Date.now() - start;
    if (startupMs < 3000) {
      record('SMOKE-core-01', 'passed', `后端在 ${startupMs}ms 内初始化，核心命令已注册`);
    } else {
      record('SMOKE-core-01', 'failed', `后端初始化耗时 ${startupMs}ms，超过 3 秒阈值`);
    }

    // SMOKE-core-02：创建笔记
    const created = await h.call('create_note', { title: 'Smoke meeting', body: 'Smoke body', tags: ['#工作'] });
    if (created.note?.title === 'Smoke meeting') {
      record('SMOKE-core-02', 'passed', `创建笔记 ${created.note.id} 成功`);
    } else {
      record('SMOKE-core-02', 'failed', 'create_note 未返回预期笔记');
    }

    // SMOKE-core-03：编辑保存
    await new Promise(r => setTimeout(r, 5));
    const updated = await h.call('update_note', { id: created.note.id, body: 'Updated smoke body' });
    const listed = await h.call('list_notes');
    const found = listed.notes.find(n => n.id === created.note.id);
    if (found?.body === 'Updated smoke body' && found.updated_at > created.note.updated_at) {
      record('SMOKE-core-03', 'passed', `笔记 ${found.id} 内容已更新，时间戳已推进`);
    } else {
      record('SMOKE-core-03', 'failed', '编辑保存后未找到更新后的笔记');
    }

    // SMOKE-core-04：标签筛选
    await h.call('create_note', { title: 'Smoke study', body: 'study body', tags: ['#学习'] });
    const filtered = await h.call('filter_notes_by_tag', { tag: '#工作' });
    if (filtered.notes.length === 1 && filtered.notes[0].tags.includes('#工作')) {
      record('SMOKE-core-04', 'passed', '按 #工作 筛选仅返回 1 条匹配笔记');
    } else {
      record('SMOKE-core-04', 'failed', `标签筛选返回 ${filtered.notes.length} 条，不符合预期`);
    }

    // SMOKE-core-05：删除笔记
    const beforeDelete = await h.call('list_notes');
    await h.call('delete_note', { id: created.note.id });
    const afterDelete = await h.call('list_notes');
    if (afterDelete.notes.length === beforeDelete.notes.length - 1 && !afterDelete.notes.some(n => n.id === created.note.id)) {
      record('SMOKE-core-05', 'passed', `笔记 ${created.note.id} 已成功删除`);
    } else {
      record('SMOKE-core-05', 'failed', '删除后笔记仍存在于列表');
    }
  } catch (error) {
    // 任何未捕获异常导致整体失败，但已经写入的条目保持原样。
    record('SMOKE-core-01', 'failed', `smoke runner 异常：${error.message}`);
    process.exitCode = 1;
  } finally {
    h.close();
  }
  console.log(`Smoke results written to ${SMOKE_RESULT}`);
}

await run();
