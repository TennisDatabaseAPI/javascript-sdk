const number = (headers, name) => {
  const v = headers.get(name);
  return v !== null && /^\d+$/.test(v) ? Number(v) : null;
};

/** The key's limits as an answer reported them. Null where the answer did not say. */
export const limitsFrom = headers => ({
  limit: number(headers, 'x-ratelimit-limit'),
  remaining: number(headers, 'x-ratelimit-remaining'),
  reset: number(headers, 'x-ratelimit-reset'),
  quotaRemaining: number(headers, 'x-quota-remaining'),
});

/** Where some answers keep their rows, beside other details. */
const LISTS = ['weeks', 'before_each_match', 'matches'];

/** One answer: `data`, `meta`, and for lists every page after it. */
export class Answer {
  #next;

  constructor(data, meta, headers, next = null) {
    this.data = data;
    this.meta = meta;
    Object.defineProperty(this, 'headers', { value: headers });
    this.#next = next;
  }

  get rateLimit() {
    return limitsFrom(this.headers);
  }

  /** The rows of this page. */
  get rows() {
    if (Array.isArray(this.data)) return this.data;
    const name = LISTS.find(n => Array.isArray(this.data?.[n]));
    return name ? this.data[name] : [];
  }

  /** Where the next page starts, or null on the last one. */
  get nextCursor() {
    return this.meta.next_cursor || null;
  }

  /** What asks for the next page: a cursor, or a page number on the lists that only count their pages. */
  get #following() {
    if (this.nextCursor !== null) return { cursor: this.nextCursor };
    return Number.isInteger(this.meta.next_page) && !('next_cursor' in this.meta) ? { page: this.meta.next_page } : null;
  }

  get hasMore() {
    return this.#next !== null && this.#following !== null;
  }

  /** The next page, or null on the last one. */
  async nextPage() {
    return this.hasMore ? this.#next(this.#following) : null;
  }

  /** Every page, this one first. */
  async* pages() {
    let page = this;
    while (page) {
      yield page;
      const last = JSON.stringify(page.#following);
      page = await page.nextPage();
      if (page && JSON.stringify(page.#following) === last && !page.rows.length) return;
    }
  }

  /** Every row of every page, fetched as you go, so memory stays flat however long the list. */
  async* items({ max = Infinity } = {}) {
    if (max <= 0) return;
    let n = 0;
    for await (const page of this.pages()) {
      for (const row of page.rows) {
        yield row;
        n += 1;
        if (n >= max) return;
      }
    }
  }

  [Symbol.asyncIterator]() {
    return this.items();
  }

  toJSON() {
    return { data: this.data, meta: this.meta };
  }
}
