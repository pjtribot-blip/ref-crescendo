// Titre d'une critique : le titre WordPress de l'article, entités HTML décodées.
// Le cartouche n'est plus lu pour le titre : ses astérisques sont des renvois
// (« Otello* », « (*1929) »), pas une mise en forme, et donnaient des fragments de générique.

const NOMMEES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', ndash: '–', mdash: '—', hellip: '…',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', shy: '' }

export function decoderEntites(s) {
  let t = String(s || '')
  for (let i = 0; i < 2 && /&(#\d+|#x[\da-f]+|[a-z]+);/i.test(t); i++) {
    t = t.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
      .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&([a-z]+);/gi, (m, n) => NOMMEES[n.toLowerCase()] ?? m)
  }
  return t
}

export function titreCritique(post) {
  return decoderEntites(String(post?.title?.rendered || '').replace(/<[^>]+>/g, ''))
    .replace(/[ \t\r\n]+/g, ' ').trim() // espaces insécables gardés (typographie française)
}
