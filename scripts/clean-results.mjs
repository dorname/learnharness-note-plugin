import { rm } from 'node:fs/promises';
import { createRequire } from 'node:module';

// 上报器每执行一个用例就追加一行；完整跑一轮之前先清空结果文件。
// 结果文件的位置由上报器判定（向上找 OpenLogos 项目根），这里不另算一份。
const require = createRequire(import.meta.url);
const { RESULT_PATH } = require('../tests/reporter.cjs');

if (RESULT_PATH) {
  await rm(RESULT_PATH, { force: true });
  console.log('Cleared test-results.jsonl');
} else {
  // 本仓库未接入 OpenLogos：没有结果文件可清，如实说明而不是假装清过。
  console.log('No OpenLogos project root found; test results are not recorded.');
}
