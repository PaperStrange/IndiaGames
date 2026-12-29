// 比较两份页面的数据块：列出 view "Board" 读取的每个常量里不同的条目。
// 用法：node data-diff.cjs <旧页面> <新页面>
const fs = require('node:fs')
const path = require('node:path')

const DATA_START = '// ---- 数据：改计划时只改这一段 ----'
const DATA_END = '// ---- 数据到此为止 ----'
// view "Board" 读取的常量
const BOARD_NAMES = ['STAMP', 'FOOTNOTE', 'SUM', 'FIRST_DAY', 'LAST_DAY', 'LANES', 'MARKS', 'RESETS', 'REASONS', 'READINGS', 'CARDS', 'ASKS', 'LEFT_OUT']
// view "Board" 读取的 ASKS 字段与 CARDS 字段
const ASK_FIELDS = ['ask', 'minutes', 'when', 'context', 'links']
const CARD_FIELDS = ['id', 'lane', 'from', 'to', 'state', 'short', 'what', 'exit', 'serves']

async function readData(pagePath) {
  const source = fs.readFileSync(pagePath, 'utf8')
  const start = source.indexOf(DATA_START)
  const end = source.indexOf(DATA_END)
  if (start === -1 || end === -1) throw new Error(`${pagePath} has lost a marker comment of its data block`)
  const moduleText = `${source.slice(start, end)}\nexport { ${BOARD_NAMES.join(', ')} }`
  return import(`data:text/javascript;charset=utf-8,${encodeURIComponent(moduleText)}`)
}

const pick = (entry, fields) => Object.fromEntries(fields.map((field) => [field, entry[field]]))
const show = (value) => JSON.stringify(value).slice(0, 160)

// 两段文字第一处不同的位置附近的片段
function firstDifference(before, after) {
  let index = 0
  while (index < before.length && before[index] === after[index]) index += 1
  const from = Math.max(0, index - 40)
  return `at ${index}: "${before.slice(from, index + 80)}" -> "${after.slice(from, index + 80)}"`
}

function compareLists(name, before, after, keyOf, fields) {
  const lines = []
  const afterByKey = new Map(after.map((entry) => [keyOf(entry), entry]))
  const beforeKeys = new Set(before.map(keyOf))
  for (const entry of before) {
    const key = keyOf(entry)
    if (!afterByKey.has(key)) {
      lines.push(`${name} ${key}: gone`)
      continue
    }
    const other = afterByKey.get(key)
    for (const field of fields ?? Object.keys(entry)) {
      const old = JSON.stringify(entry[field])
      const present = JSON.stringify(other[field])
      if (old !== present) lines.push(`${name} ${key}.${field}: ${typeof entry[field] === 'string' ? firstDifference(entry[field], String(other[field])) : `${show(entry[field])} -> ${show(other[field])}`}`)
    }
  }
  for (const entry of after) if (!beforeKeys.has(keyOf(entry))) lines.push(`${name} ${keyOf(entry)}: new, ${show(fields ? pick(entry, fields) : entry)}`)
  if (JSON.stringify(before.map(keyOf).filter((key) => afterByKey.has(key))) !== JSON.stringify(after.map(keyOf).filter((key) => beforeKeys.has(key)))) lines.push(`${name}: the order changed`)
  return lines
}

async function main() {
  const [oldPath, newPath] = process.argv.slice(2).map((argument) => path.resolve(argument))
  const before = await readData(oldPath)
  const after = await readData(newPath)
  const lines = []
  for (const name of ['STAMP', 'FOOTNOTE', 'SUM', 'FIRST_DAY', 'LAST_DAY']) {
    if (before[name] !== after[name]) lines.push(`${name}: ${firstDifference(before[name], after[name])}`)
  }
  for (const name of ['RESETS']) if (JSON.stringify(before[name]) !== JSON.stringify(after[name])) lines.push(`${name}: ${show(before[name])} -> ${show(after[name])}`)
  lines.push(...compareLists('LANES', before.LANES, after.LANES, (lane) => lane.key))
  lines.push(...compareLists('MARKS', before.MARKS, after.MARKS, (mark) => `${mark.from} ${mark.label}`))
  lines.push(...compareLists('REASONS', before.REASONS, after.REASONS, (reason) => reason.letter))
  lines.push(...compareLists('READINGS', Object.entries(before.READINGS), Object.entries(after.READINGS), ([id]) => id, [1]))
  lines.push(...compareLists('CARDS', before.CARDS, after.CARDS, (card) => card.id, CARD_FIELDS))
  lines.push(...compareLists('ASKS', before.ASKS, after.ASKS, (ask) => ask.ask, ASK_FIELDS))
  lines.push(...compareLists('LEFT_OUT', before.LEFT_OUT, after.LEFT_OUT, (entry) => entry.what))
  for (const line of lines) console.log(line)
  console.log(`${lines.length} differences in what the view "Board" reads`)
}

main()
