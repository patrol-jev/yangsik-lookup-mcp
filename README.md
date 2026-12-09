# 기준표 찾기 (Reference Table Lookup)

<img src="logo.png" width="96" alt="">

**공개된 나라 기준표에서 코드나 이름을 찾는** 원격 MCP 서버입니다.\
찾은 항목을 표의 판(날짜) · 원문 주소와 같이 돌려줍니다.\
모델을 쓰지 않습니다. 글을 통째로 받지 않고, 해석 · 판단을 하지 않습니다.

A remote MCP server that looks up a code or a name in public Korean\
reference tables and returns the entry with its edition date and source.\
No model, no documents, no interpretation. Read-only, no sign-in.

```
https://patrol.ai.kr/yangsik/lookup/mcp
```

## 찾는 표

| 표 | 판 |
|---|---|
| **KCD-9** | 2026-01-01 시행 |
| **약제급여목록** | 2026-09-01 |
| **예방접종일정표** | 2026 |

KCD-9는 통계청 한국표준질병·사인분류입니다.\
약제급여목록은 보건복지부 약제급여목록 및 급여상한금액표(공개용)입니다.\
예방접종일정표는 질병관리청 표준예방접종일정표입니다.

## 도구 둘

### `search_lookup`

| 인자 | 뜻 |
|---|---|
| **`query`** | 코드나 낱말 하나 |
| **`table`** | `kcd` · `drug` · `vaccine` |
| **`limit`** | 개수(기본 10 · 최대 30) |

`query`는 40자 이하 한 줄입니다. 예: `J02`, `인두염`, `DTaP`.\
`table`을 안 주면 세 표를 다 찾습니다.\
돌려주는 것은 `results`(표 · 코드 · 이름) · `total` · `sources`입니다.

### `get_entry`

| 인자 | 뜻 |
|---|---|
| **`table`** | `kcd` · `drug` · `vaccine` |
| **`code`** | `search_lookup` 결과의 코드 |

| 표 | 돌려주는 것 |
|---|---|
| **KCD-9** | 이름 · 위 · 아래 코드 · 제외 |
| **약제급여목록** | 성분 · 규격 · 상한금액 |
| **예방접종일정표** | 백신 · 차수 · 나이 칸 |

KCD-9는 최하위인지, 포함 용어, 별표(*) · 검표(†)도 돌려줍니다.\
지금 판에 없는 코드는 `in_table: false`로 답합니다.

## 예시

```
search_lookup { "query": "J02" }
```

| 코드 | 이름 |
|---|---|
| **J02** | 급성 인두염 |
| **J02.0** | 연쇄알균인두염 |
| **J02.8** | 기타 명시된 병원체에 의한 급성 인두염 |
| **J02.9** | 상세불명의 급성 인두염 |

## 하지 않는 것

- 글을 통째로 받지 않습니다. 여러 줄이나 41자 넘는 검색어는 거절합니다.
- 해석 · 판단 · 권하는 말을 내지 않습니다. 표에 적힌 것만 보입니다.
- 검색어를 남기지 않습니다. 부른 횟수만 셉니다.

## 붙이기

```
claude mcp add --transport http yangsik-lookup https://patrol.ai.kr/yangsik/lookup/mcp
```

## 시험

```
npm test
```

`test/cases.json`의 부름을 서버에 보내 `expected.json`과 견줍니다.\
Node.js 18 이상, 의존 꾸러미 없음입니다.

## 알아 둘 것

- 개인정보 처리방침: <https://patrol.ai.kr/yangsik/privacy>
- 이용 안내: <https://patrol.ai.kr/yangsik/terms>
- 코드는 MIT입니다.
