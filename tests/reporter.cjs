'use strict';
// OpenLogos 上报器：每个执行的用例向 OpenLogos 项目根下的
// logos/resources/verify/test-results.jsonl 追加一条 JSONL 记录（格式见 logos/spec/test-results.md）。
const fs = require('node:fs');
const path = require('node:path');

// OpenLogos 项目根 = 含有 logos/logos.config.json 的目录。从本文件位置逐级向上查找，
// 所以插件目录无论独立成库，还是放在宿主仓库的 plugins/<id>/ 下，都写到同一个位置。
// 找不到（本仓库未接入 OpenLogos）时为 null：不写到仓库之外，也不凭空造出 logos/ 目录。
// 例外是调用方用环境变量 OPENLOGOS_PROJECT_ROOT 指定了项目根：宿主仓库做联调时会把本目录
// 复制到系统临时目录再运行，那时向上找不到宿主，结果要写进它指定的位置。
function findResultPath(start) {
  const configured = process.env.OPENLOGOS_PROJECT_ROOT?.trim();
  if (configured) {
    return path.join(path.resolve(configured), 'logos', 'resources', 'verify', 'test-results.jsonl');
  }
  let directory = start;
  for (;;) {
    if (fs.existsSync(path.join(directory, 'logos', 'logos.config.json'))) {
      return path.join(directory, 'logos', 'resources', 'verify', 'test-results.jsonl');
    }
    const parent = path.dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
}
const RESULT_PATH = findResultPath(__dirname);

// scenario 由用例 ID 推导：形如 (UT|ST)-S<两位数字>-<编号> 的 ID 取其中的 S<两位数字>
//（UT-S02-01 → S02）；不符合该形状的 ID 保持旧行为，上报为 S01。
// 任何形状的 ID 都照常上报，绝不因形状抛错或丢报。
function scenarioOf(id) {
  const matched = /^(?:UT|ST)-(S\d{2})-\d{2,3}$/.exec(String(id ?? ''));
  return matched ? matched[1] : 'S01';
}

function record(id, status, durationMs, error) {
  if (!RESULT_PATH) return;
  const row = { id, status, duration_ms: durationMs, timestamp: new Date().toISOString(), scenario: scenarioOf(id) };
  if (status === 'fail') row.error = String(error ?? 'unknown failure');
  fs.mkdirSync(path.dirname(RESULT_PATH), { recursive: true });
  fs.appendFileSync(RESULT_PATH, `${JSON.stringify(row)}\n`, { mode: 0o600 });
}

// 包装一个 node:test 用例，并按 OpenLogos 用例 ID 上报执行结果。
function reported(test, id, name, fn) {
  test(name, async t => {
    const started = Date.now();
    try {
      await fn(t);
      record(id, 'pass', Date.now() - started);
    } catch (error) {
      record(id, 'fail', Date.now() - started, error?.stack ?? error);
      throw error;
    }
  });
}
module.exports = { reported, record, RESULT_PATH };
