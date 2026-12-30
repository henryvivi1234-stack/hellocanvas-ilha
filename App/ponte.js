// Roda dentro do HelloCanvas: leva a imagem do botao de salvar para a galeria do iPhone.
(() => {
  const app = window.webkit?.messageHandlers?.salvar
  if (!app || !window.HC_APP || window.top !== window) return
  // Ilha Dinamica: ve os pedidos que a tela faz ao PC e passa para o app, que continua acompanhando em segundo plano.
  const ilha = window.webkit.messageHandlers.ilha, vistos = new Set(), real = window.fetch
  if (ilha) window.fetch = async (alvo, opts) => {
    const res = await real.call(window, alvo, opts)
    const m = /^(https?:\/\/[^/]+)\/v1\/jobs(?:\/([0-9a-f-]{36}))?$/.exec(String(alvo)), codigo = opts?.headers?.Authorization
    if (m?.[2] && res.status === 404) guardar(abertos().filter(id => id !== m[2]))   // o PC ja esqueceu esse
    if (m && codigo && res.ok) res.clone().json().then(d => {
      if (m[2] && !/^(queued|running)$/.test(d.status)) guardar(abertos().filter(id => id !== m[2]))
      const ids = (m[2] ? (/^(queued|running)$/.test(d.status) ? [m[2]] : []) : d.ids || [d.id]).filter(id => id && !vistos.has(id))
      if (!ids.length) return
      ids.forEach(id => vistos.add(id))
      guardar([...new Set([...abertos(), ...ids])].slice(-20))
      ilha.postMessage({ url: m[1], codigo, ids })
    }).catch(() => {})
    return res
  }
  // Se o iOS fechar o app de vez, ao abrir de novo ele pergunta ao PC pelos pedidos que ficaram abertos.
  function abertos() { try { return JSON.parse(localStorage.getItem('hc-ilha')) || [] } catch { return [] } }
  function guardar(ids) { try { localStorage.setItem('hc-ilha', JSON.stringify(ids)) } catch {} }
  try {
    const pc = JSON.parse(localStorage.getItem('hc-pc'))
    if (ilha && pc?.url && pc.code) for (const id of abertos()) window.fetch(pc.url + '/v1/jobs/' + id, { headers: { Authorization: 'Bearer ' + pc.code }, credentials: 'omit', redirect: 'error' }).catch(() => {})
  } catch {}
  let wanted = false
  // Interface: abre a que veio no app. Se o site tiver uma mais nova, guarda para a proxima abertura.
  const number = code => Number(/^\/\/v(\d+)\n/.exec(code || '')?.[1] || 0)
  const veil = document.createElement('style')
  veil.textContent = 'html{visibility:hidden;background:#07060c}'
  document.documentElement?.append(veil)
  setTimeout(() => veil.remove(), 4000)
  async function visual() {
    let code = window.HC_VISUAL || '', kept = ''
    try { kept = localStorage.getItem('hc-visual') || '' } catch {}
    const open = c => import(URL.createObjectURL(new Blob([c], { type: 'text/javascript' })))
    try {
      if (number(kept) > number(code)) await open(kept).catch(() => { localStorage.removeItem('hc-visual'); return open(code) })
      else await open(code)
    } catch {}
    veil.remove()
    try {
      const res = await fetch('/movel.js', { cache: 'no-cache' }), fresh = res.ok ? await res.text() : ''
      if (number(fresh) > Math.max(number(code), number(kept))) localStorage.setItem('hc-visual', fresh)
    } catch {}
  }
  const start = () => {
    const link = document.getElementById('save')
    if (!link) return
    const text = t => { if (link.textContent !== t) link.textContent = t }
    async function send(url) {
      wanted = false
      text('Salvando…')
      try {
        const res = await fetch(url)
        if (!res.ok) throw 0
        const blob = await res.blob()
        const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob) })
        app.postMessage({ tipo: blob.type, dados: data.slice(data.indexOf(',') + 1) })
      } catch { text('Falhou · toque de novo') }
    }
    window.helloSalvo = ok => text(ok ? 'Salvo na galeria ✓' : 'Falhou · toque de novo')
    let full = '' // endereco do original ja baixado
    // Do PC: o primeiro toque baixa o original; quando chega, salva sem pedir outro toque.
    const look = () => {
      const t = link.textContent
      if (t.startsWith('Pronto')) full = link.href
      if (t.startsWith('Baixar original')) { wanted = false; text('Salvar na galeria') }
      else if (t.startsWith('Pronto') && wanted) send(link.href)
      else if (t.startsWith('Falhou')) wanted = false
    }
    new MutationObserver(look).observe(link, { childList: true, characterData: true, subtree: true })
    look()
    window.addEventListener('click', e => {
      if (!e.target.closest?.('#save')) return
      const t = link.textContent
      if (t.startsWith('Salvando') || t.startsWith('Baixando')) { e.preventDefault(); e.stopImmediatePropagation(); return }
      // So a copia leve do PC precisa buscar o original antes; o resto ja pode ir para a galeria.
      const light = link.href.startsWith('blob:') && link.href !== full && !/^(Pronto|Salvo)/.test(t)
      if (!light) {
        e.preventDefault(); e.stopImmediatePropagation()
        send(link.href)
      } else wanted = true
    }, true)
  }
  const go = () => { start(); visual() }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go()
})()
