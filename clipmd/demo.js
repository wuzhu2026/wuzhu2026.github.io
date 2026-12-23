(() => {
  const byId = id => document.getElementById(id)
  const sample = byId('sample')
  const paste = byId('paste')
  const output = byId('markdown')
  const copy = byId('copy')
  const convert = byId('convert')
  let timer

  function parse(html) {
    // Template contents have no browsing context, even for resource elements.
    const source = '<template>' + html.replace(/<\/template\b/gi, '&lt;/template') + '</template>'
    const doc = new DOMParser().parseFromString(source, 'text/html')
    const fragment = doc.querySelector('template').content
    fragment.querySelectorAll('template,script,style,noscript,iframe,object,svg,math,embed,video,audio,canvas').forEach(el => el.remove())
    // Unknown wrappers contribute only their children.
    const allowed = 'h1,h2,h3,h4,h5,h6,p,div,section,article,main,header,footer,blockquote,br,strong,b,em,i,s,del,strike,pre,code,a,ol,ul,li,table,thead,tbody,tfoot,tr,td,th,span'
    for (const el of fragment.querySelectorAll('*')) {
      if (!el.matches(allowed)) el.replaceWith(...el.childNodes)
    }
    return selectionToMd(fragment)
  }

  function update() {
    const selection = window.getSelection()
    const selected = !selection.isCollapsed && sample.contains(selection.anchorNode)
      && sample.contains(selection.focusNode)
    output.textContent = sample.hidden ? parse(paste.value)
      : selectionToMd(selected ? snapshot() : sample)
    copy.disabled = !output.textContent
    copy.textContent = 'Copy Markdown'
  }

  function switchMode(pasting) {
    sample.hidden = pasting
    paste.hidden = !pasting
    byId('example-tab').setAttribute('aria-pressed', String(!pasting))
    byId('paste-tab').setAttribute('aria-pressed', String(pasting))
    byId('hint').textContent = pasting ? 'Rich text appears as HTML. Everything stays in your browser.'
      : 'Select any part of the answer, or convert it all.'
    convert.textContent = pasting ? 'Convert HTML' : 'Convert selection'
    if (pasting) paste.focus()
    update()
  }

  byId('example-tab').onclick = () => switchMode(false)
  byId('paste-tab').onclick = () => switchMode(true)
  paste.onpaste = event => {
    const html = event.clipboardData.getData('text/html')
    const plain = event.clipboardData.getData('text/plain')
    if (!html || /^\s*<[a-z]/i.test(plain)) return
    event.preventDefault()
    paste.setRangeText(html, paste.selectionStart, paste.selectionEnd, 'end')
    update()
  }
  paste.oninput = update
  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection()
    if (!sample.hidden && (selection.isCollapsed || sample.contains(selection.anchorNode))) update()
  })
  for (const button of [copy, convert]) button.onmousedown = event => event.preventDefault()
  convert.onclick = update
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(output.textContent)
      copy.textContent = 'Copied!'
    } catch {
      copy.textContent = 'Select and copy manually'
    }
    clearTimeout(timer)
    timer = setTimeout(() => { copy.textContent = 'Copy Markdown' }, 1600)
  }
  update()
})()
