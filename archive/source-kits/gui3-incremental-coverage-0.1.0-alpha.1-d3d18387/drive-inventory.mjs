import { createHash } from 'node:crypto';

export const ROOT = '1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK';
export const FOLDER = 'application/vnd.google-apps.folder';

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  }
  return value;
}
export const hash = (value) =>
  createHash('sha256')
    .update(JSON.stringify(canonical(value)))
    .digest('hex');
export const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export function need(ok, message) {
  if (!ok) throw new Error(message);
}

export function readInventory(input) {
  need(
    input.schema === 1 &&
      input.rootId === ROOT &&
      Array.isArray(input.files) &&
      input.files.length,
    'A complete Latest Standard inventory is required',
  );
  const files = new Map();
  for (const row of input.files) {
    for (const key of ['id', 'parent', 'name', 'type'])
      need(
        typeof row[key] === 'string' && row[key].trim(),
        'Invalid inventory field: ' + key,
      );
    need(
      !files.has(row.id) && row.id !== ROOT,
      'Duplicate Drive identity: ' + row.id,
    );
    const item = {
      id: row.id,
      parent: row.parent,
      name: row.name,
      type: row.type,
    };
    if (row.type !== FOLDER) {
      need(
        typeof row.modified === 'string' &&
          Number.isFinite(Date.parse(row.modified)),
        'Missing source modification time: ' + row.name,
      );
      item.modified = new Date(row.modified).toISOString();
    }
    files.set(row.id, item);
  }
  for (const file of files.values()) {
    const seen = new Set([file.id]);
    let parent = file.parent;
    while (parent !== ROOT) {
      need(
        !seen.has(parent) && files.get(parent)?.type === FOLDER,
        'Incomplete or cyclic folder tree at ' + file.id,
      );
      seen.add(parent);
      parent = files.get(parent).parent;
    }
  }
  return {
    schema: 1,
    rootId: ROOT,
    files: [...files.values()].sort((a, b) => compare(a.id, b.id)),
  };
}

// Follow owned folders. A shortcut is a pointer whose external target needs its own owner.
export async function capture(listPage) {
  const folders = [ROOT],
    visited = new Set([ROOT]),
    files = [];
  for (const parent of folders) {
    let token;
    const tokens = new Set();
    do {
      const page = await listPage(parent, token);
      need(
        page.incompleteSearch !== true && Array.isArray(page.files),
        'Incomplete Drive listing for ' + parent,
      );
      for (const f of page.files) {
        files.push({
          id: f.id,
          parent,
          name: f.name,
          type: f.mimeType,
          modified: f.modifiedTime,
        });
        if (f.mimeType === FOLDER) {
          need(!visited.has(f.id), 'Duplicate folder: ' + f.id);
          visited.add(f.id);
          folders.push(f.id);
        }
      }
      token = page.nextPageToken;
      need(!token || !tokens.has(token), 'Repeated pagination token');
      if (token) tokens.add(token);
    } while (token);
  }
  return readInventory({ schema: 1, rootId: ROOT, files });
}

export async function listDrivePage(parent, pageToken) {
  const bearer = process.env.GUI3_DRIVE_READ_TOKEN;
  need(
    bearer,
    'Set GUI3_DRIVE_READ_TOKEN to a provisioned read-only Drive access token, or use an exported inventory.',
  );
  need(/^[A-Za-z0-9_-]+$/.test(parent), 'Invalid parent ID');
  const url = new URL('https://www.googleapis.com/drive/v3/files');
  const params = {
    q: "'" + parent + "' in parents and trashed = false",
    fields:
      'nextPageToken,incompleteSearch,files(id,name,mimeType,modifiedTime)',
    pageSize: '1000',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  };
  if (pageToken) params.pageToken = pageToken;
  url.search = new URLSearchParams(params);
  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + bearer },
    signal: AbortSignal.timeout(30000),
  });
  need(
    res.ok,
    'Drive listing failed with HTTP ' + res.status + ' for ' + parent,
  );
  return res.json();
}
