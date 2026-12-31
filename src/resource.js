/** What every group of calls shares. */
export class Resource {
  constructor(client) {
    // Not listed when the client is printed.
    Object.defineProperty(this, '_client', { value: client });
  }

  _get(path, params) {
    return this._client.get(path, params);
  }
}
