// 본보기 부름(cases.json)을 서버에 보내, 답에서 바뀌지 않는 것이
// 적어 둔 답(expected.json)과 같은지 본다. 의존 꾸러미 없음(Node 18 이상).
//
//   node test/check.test.mjs            견주기
//   node test/check.test.mjs --update   지금 답으로 expected.json 을 새로 씀
//   MCP_URL=http://localhost:3000/yangsik/lookup/mcp node test/check.test.mjs
import { readFile, writeFile } from "node:fs/promises";

const URL_ = process.env.MCP_URL ?? "https://patrol.ai.kr/yangsik/lookup/mcp";
const here = new URL(".", import.meta.url);
const cases = JSON.parse(await readFile(new URL("cases.json", here), "utf8"));
const expectedFile = new URL("expected.json", here);

async function call(c, id) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name: c.tool, arguments: c.arguments } }),
  });
  const body = await res.json();
  if (body.error) throw new Error(JSON.stringify(body.error));
  if (body.result.isError) return { refused: true };
  return JSON.parse(body.result.content[0].text);
}

// 답에서 표의 판이 바뀌지 않는 한 같은 것만 남긴다.
const pick = (a) =>
  a.refused
    ? { refused: true }
    : a.results
      ? { total: a.total, results: a.results.map((r) => ({ table: r.table, code: r.code, name: r.name })) }
      : { in_table: a.in_table, code: a.code, name: a.name ?? a.vaccine, parent: a.parent?.code, children: a.children?.map((c) => c.code), age: a.age, nearest: a.nearest?.code };

const got = {};
for (const [n, c] of cases.entries()) got[c.name] = pick(await call(c, n + 1));

if (process.argv.includes("--update")) {
  await writeFile(expectedFile, JSON.stringify(got, null, 2) + "\n");
  console.log(`expected.json 을 새로 썼습니다(${cases.length}건).`);
} else {
  const want = JSON.parse(await readFile(expectedFile, "utf8"));
  let bad = 0;
  for (const c of cases) {
    const same = JSON.stringify(got[c.name]) === JSON.stringify(want[c.name]);
    if (!same) bad++;
    console.log(`${same ? "맞음" : "다름"}  ${c.name}`);
  }
  console.log(bad ? `\n${bad}건 다름` : `\n${cases.length}건 모두 맞음`);
  process.exit(bad ? 1 : 0);
}
