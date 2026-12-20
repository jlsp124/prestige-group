// Match the words on a bill, including familiar abbreviations. No network,
// history or browser storage. Keep place names such as Fort St. John intact.
export function normalize(value:string) {
  return value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[.’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
    .replace(/\s+(inc|incorporated|ltd|limited|corp|corporation)$/,'');
}

export function searchable(text='', phone='') {
  const name=normalize(text);
  return {name,words:name.split(' '),digits:phone.replace(/\D/g,'')};
}

export function queryFor(value:string) {
  const term=normalize(value);
  const digits=/^[+().\-\d\s–—]+$/.test(value) ? value.replace(/\D/g,'') : '';
  const terms=term.split(' ').filter(Boolean);
  return {
    active:Boolean(term),
    matches(record:ReturnType<typeof searchable>) {
      if (digits) return record.digits.includes(digits);
      return terms.every(word=>word.length < 3
        ? record.words.some(w=>w.startsWith(word))
        : record.name.includes(word));
    },
  };
}
