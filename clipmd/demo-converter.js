// Synced from clipmd-extension/src/core/selection_to_md.js for classic scripts.
// Stop selection ancestors at the sample boundary.
// executeScript serializes this function alone. With a DOM argument it is also
// usable in Node. Only plain data crosses the tab boundary, never live HTML.
function snapshot(fragment, ancestors = []) {
  let plain, baseURL, range
  if (arguments.length === 0) {
    const selection = window.getSelection()
    if (!selection?.rangeCount || selection.isCollapsed) return null
    range = selection.getRangeAt(0)
    plain = selection.toString()
    baseURL = document.baseURI
    fragment = range.commonAncestorContainer
    let node = fragment
    while (node.parentElement && !node.matches?.('pre, ul, ol, table, #sample')) {
      node = node.parentElement
      ancestors.push(node)
    }
  }

  function describe(node, children) {
    const tag = node.localName || 'root'
    const attr = name => node.getAttribute?.(name)
    const item = { tag, children }
    if (tag === 'a') item.href = attr('href')
    if (tag === 'pre' || tag === 'code')
      item.lang = attr('class')?.match(/(?:^|\s)language-([\w.+#-]+)/i)?.[1]
    if (tag === 'li') item.value = attr('value')
    if (tag === 'ol') {
      item.start = Number(attr('start') ?? 1)
      // Count preceding siblings without copying their text.
      if (range) {
        for (const li of node.children) {
          if (li.localName !== 'li') continue
          if (range.intersectsNode(li)) break
          item.start = Number(li.getAttribute('value') ?? item.start) + 1
        }
      }
    }
    return item
  }
  function excluded(node) {
    if (node.nodeType !== 1) return false
    if (node.matches('script,style,template,noscript,button,[hidden],[aria-hidden="true"],.sr-only')) return true
    const style = node.ownerDocument.defaultView?.getComputedStyle(node) ?? node.style
    return style?.display === 'none'
  }
  function read(node) {
    if (range && !range.intersectsNode(node)) return ''
    if (node.nodeType === 3) {
      const start = node === range?.startContainer ? range.startOffset : 0
      const end = node === range?.endContainer ? range.endOffset : node.length
      return node.substringData(start, end - start)
    }
    if (node.nodeType !== 1 && node.nodeType !== 11) return ''
    if (excluded(node)) return ''
    return describe(node, Array.from(node.childNodes, read).filter(Boolean))
  }
  // A selection can start inside an excluded subtree, even below a list or pre.
  for (let parent = fragment.parentElement; parent; parent = parent.parentElement) {
    if (excluded(parent)) return { tree: '', plain, baseURL }
  }
  if (!range && ancestors.some(excluded)) return { tree: '', plain, baseURL }
  let tree = read(fragment)
  for (const parent of ancestors) tree = describe(parent, tree.tag === 'root' ? tree.children : [tree])
  return { tree, plain, baseURL }
}

const raw = n => typeof n === 'string' ? n : n.tag === 'br' ? '\n' : n.children.map(raw).join('')
const block = s => s ? '\n\n' + s + '\n\n' : ''
const clean = s => s.trim().replace(/\n(?:[ \t]*\n)+/g, '\n\n')
const marks = { strong: '**', b: '**', em: '*', i: '*', del: '~~', s: '~~', strike: '~~' }

function ticks(s, min) {
  for (const run of s.matchAll(/`+/g)) min = Math.max(min, run[0].length + 1)
  return '`'.repeat(min)
}

function destination(href, base) {
  if (!href?.trim()) return
  try {
    const url = new URL(href, base)
    if (['http:', 'https:', 'mailto:'].includes(url.protocol))
      return url.href.replaceAll('(', '%28').replaceAll(')', '%29')
  } catch { /* Keep the label of malformed links. */ }
}

// Accept a DOM node or a snapshot. Ancestors run from nearest to outermost.
function selectionToMd(input, { ancestors = [], baseURL } = {}) {
  if (!input) return ''
  const { tree, baseURL: base } = Object.hasOwn(input, 'tree') ? input : snapshot(input, ancestors)
  if (!raw(tree).trim()) return ''

  // Keep verbatim spans outside whitespace normalization.
  const literals = []
  function literal(s) {
    literals.push(s)
    return '\x00' + (literals.length - 1) + '\x00'
  }
  const inside = n => n.children.map(render).join('')
  function list(n) {
    let index = Number.isInteger(n.start) ? n.start : 1
    const lines = []
    for (const li of n.children) {
      if (li.tag !== 'li') continue
      if (li.value != null && Number.isInteger(Number(li.value))) index = Number(li.value)
      const prefix = n.tag === 'ol' ? index++ + '. ' : '- '
      const body = clean(li.children.map(child =>
        ['ol','ul'].includes(child.tag) ? '\n' + list(child) + '\n' : render(child)
      ).join(''))
      if (body) lines.push(prefix + body.replace(/\n(?!\n)/g, '\n' + ' '.repeat(prefix.length)))
    }
    return lines.join('\n')
  }

  let inTable = false
  function table(n) {
    inTable = true
    const rows = []
    function visit(node) {
      if (node.tag === 'tr') {
        const cells = node.children.filter(c => ['td','th'].includes(c.tag))
        if (cells.length) rows.push(cells.map(c => clean(inside(c)).replace(/\n+/g, '<br>').replaceAll('|', '\\|')))
      } else if (node.children) node.children.forEach(visit)
    }
    visit(n)
    inTable = false
    if (!rows.length) return ''
    const width = Math.max(...rows.map(r => r.length))
    rows.splice(1, 0, Array(width).fill('---'))
    return rows.map(r => '| ' + Array.from({length: width}, (_, i) => r[i] ?? '').join(' | ') + ' |').join('\n')
  }

  function render(n) {
    if (typeof n === 'string')
      return n.replaceAll('\x00', '').replace(/[\t\n\r ]+/g, ' ').replace(/[\\`*_[\]~<>]/g, '\\$&')
    const { tag } = n
    if (tag === 'br') return '  \n'
    if (tag === 'pre') {
      const code = raw(n).replace(/\r\n?/g, '\n').replace(/\n$/, '')
      const fence = ticks(code, 3)
      const lang = n.children.find(c => c.tag === 'code')?.lang || n.lang || ''
      return block(fence + lang + '\n' + code.split('\n').map(literal).join('\n') + '\n' + fence)
    }
    if (tag === 'code') {
      const code = raw(n).replace(/\r?\n/g, ' ')
      if (!code) return ''
      const fence = ticks(code, 1)
      const pad = /^[` ]|[` ]$/.test(code) ? ' ' : ''
      return fence + pad + literal(inTable ? code.replaceAll('|', '\\|') : code) + pad + fence
    }
    if (tag === 'ul' || tag === 'ol') return block(list(n))
    if (tag === 'table') return block(table(n))
    const content = inside(n)
    const body = clean(content)
    if (!body) return content ? ' ' : ''
    if (/^h[1-6]$/.test(tag)) return block('#'.repeat(Number(tag[1])) + ' ' + body)
    if (tag === 'blockquote') return block(body.split('\n').map(line => ('> ' + line).trimEnd()).join('\n'))
    if (tag === 'a') {
      const dest = destination(n.href, baseURL ?? base)
      if (dest) return '[' + body + '](' + dest + ')'
    }
    if (Object.hasOwn(marks, tag)) return content.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, a, b, c) => a + marks[tag] + b + marks[tag] + c)
    if (['p','div','section','article','main','header','footer','li','tr'].includes(tag)) return block(body)
    return content
  }
  return clean(render(tree)).replace(/\x00(\d+)\x00/g, (_, i) => literals[i])
}
