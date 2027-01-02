/* OrnOps x WeatherOps v17.3.3.0 — Data assurance (additive, guarded)
   Backup, restoration and observation integrity checks for the OrnOps
   notebook (Dusk & Kestrel nest records).

   What this layer does:
   - Read-only integrity validator for notebook records: schema/type checks,
     duplicate IDs, date/time sanity, nest/season references, eggs/chicks
     numeric sanity, and genuine-vs-tester record separation. It NEVER
     deletes or silently mutates records; the only repair offered anywhere
     is removing later copies that are deep-identical to the first record
     with the same ID, behind an explicit user confirmation.
   - Backup metadata: exports carry a `_backup` block (exported-at, record
     counts, checksum) alongside the unchanged v11 notebook fields, so new
     backups still open in older builds and old backups (no `_backup`, or
     v9 format) still import. Import verifies the checksum when present.
   - Corrupt-data recovery: if the stored notebook is unparseable or
     structurally invalid, a copy is preserved under a timestamped
     quarantine key before anything else runs. The original key is never
     overwritten by this layer; OrnOps already refuses to save over an
     unreadable notebook and starts from a blank-equivalent session.

   Everything is feature-detected and try/catch guarded: a failure here
   degrades data assurance only, never the app. */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.SuiteDataAssurance) return;

  var VERSION = '17.3.3.0';
  var NOTEBOOK_KEY = 'ornops-v11-notebook';
  var QUARANTINE_PREFIX = 'ornops-v11-quarantine-';
  var BACKUP_FORMAT = 'ornops-notebook-backup';
  var ID_RE = /^[\w:-]{1,140}$/;
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  var TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

  function plain(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* Deterministic stringify (sorted keys) so checksums survive key order. */
  function canonical(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
    var keys = Object.keys(value).sort();
    return '{' + keys.map(function (k) { return JSON.stringify(k) + ':' + canonical(value[k]); }).join(',') + '}';
  }

  /* cyrb53 — small, fast, deterministic. A corruption check, not security. */
  function hashString(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function stripBackupMeta(notebook) {
    if (!plain(notebook)) return notebook;
    var out = {};
    Object.keys(notebook).forEach(function (k) { if (k !== '_backup') out[k] = notebook[k]; });
    return out;
  }

  function checksumNotebook(notebook) {
    return 'cyrb53:' + hashString(canonical(stripBackupMeta(notebook)));
  }

  /* Tester/demo records must be explicitly flagged to count as tester data.
     Tester Mode itself keeps its data under separate tester_* storage keys
     and never writes notebook records, so anything unflagged in the
     notebook is treated as a genuine observation. */
  function isTesterRecord(r) {
    if (!plain(r)) return false;
    if (r.tester === true || r.demo === true) return true;
    if (typeof r.origin === 'string' && /^(tester|demo|test)$/i.test(r.origin.trim())) return true;
    if (typeof r.id === 'string' && /^(tester|demo)[:\-]/i.test(r.id)) return true;
    return false;
  }

  function dateValid(d) {
    if (typeof d !== 'string' || !DATE_RE.test(d)) return false;
    var dt = new Date(d + 'T12:00:00Z');
    return !isNaN(+dt) && dt.toISOString().slice(0, 10) === d;
  }

  function todayIso() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne' }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  function addDays(iso, n) {
    var dt = new Date(iso + 'T12:00:00Z');
    return new Date(+dt + n * 86400000).toISOString().slice(0, 10);
  }

  /* Read-only validator. Returns pass/warn/fail per check with counts.
     Never mutates its input. */
  function validateNotebook(notebook, opts) {
    opts = opts || {};
    var today = dateValid(opts.today) ? opts.today : todayIso();
    var checks = [];
    function add(id, label, status, count, detail, examples) {
      checks.push({ id: id, label: label, status: status, count: count || 0,
        detail: detail || '', examples: (examples || []).slice(0, 5) });
    }

    var nb = stripBackupMeta(notebook);
    var shapeOk = plain(nb) && nb.version === 11 &&
      ['nests', 'records', 'seasons', 'starred', 'pins', 'cameras'].every(function (k) { return Array.isArray(nb[k]); }) &&
      plain(nb.prefs);
    add('shape', 'Notebook structure (v11 shape)', shapeOk ? 'pass' : 'fail', shapeOk ? 1 : 0,
      shapeOk ? 'Version 11 notebook with nests, records, seasons and preferences.'
              : 'Not a complete v11 notebook (version, record lists or preferences missing).');
    if (!shapeOk) {
      return { ok: false, status: 'fail', today: today, checks: checks,
        counts: { total: 0, genuine: 0, tester: 0, nests: 0, seasons: 0 } };
    }

    var records = nb.records;
    var nestIds = {}, seasonById = {};
    nb.nests.forEach(function (n) { if (plain(n) && typeof n.id === 'string') nestIds[n.id] = 1; });
    nb.seasons.forEach(function (s) { if (plain(s) && typeof s.id === 'string') seasonById[s.id] = s; });

    var tester = records.filter(isTesterRecord).length;
    var counts = { total: records.length, genuine: records.length - tester, tester: tester,
      nests: nb.nests.length, seasons: nb.seasons.length };

    /* Schema / types */
    var schemaBad = [], schemaWarn = [];
    records.forEach(function (r, i) {
      var tag = plain(r) && typeof r.id === 'string' ? r.id : 'record #' + (i + 1);
      if (!plain(r)) { schemaBad.push(tag + ' (not an object)'); return; }
      if (typeof r.id !== 'string' || !ID_RE.test(r.id) || r.id.indexOf('legacy:') === 0) schemaBad.push(tag + ' (invalid id)');
      ['nest', 'season', 'date', 'title', 'actor', 'status'].forEach(function (k) {
        if (typeof r[k] !== 'string' || (k !== 'title' && !r[k].trim())) schemaBad.push(tag + ' (' + k + ')');
      });
      ['confidence', 'source', 'note'].forEach(function (k) {
        if (r[k] == null) schemaWarn.push(tag + ' (missing ' + k + ')');
        else if (typeof r[k] !== 'string') schemaBad.push(tag + ' (' + k + ' type)');
      });
      if (r.media != null && r.media !== '' && (typeof r.media !== 'string' || !ID_RE.test(r.media))) schemaBad.push(tag + ' (media ref)');
      if (r.readonly != null && typeof r.readonly !== 'boolean') schemaWarn.push(tag + ' (readonly type)');
    });
    add('schema', 'Record schema & types',
      schemaBad.length ? 'fail' : schemaWarn.length ? 'warn' : 'pass',
      schemaBad.length + schemaWarn.length,
      schemaBad.length ? schemaBad.length + ' field problem(s) would block saving.'
        : schemaWarn.length ? schemaWarn.length + ' optional field(s) missing or mistyped; records still usable.'
        : 'All ' + records.length + ' record(s) match the observation schema.',
      schemaBad.concat(schemaWarn));

    /* Duplicate IDs */
    var seen = {}, dupIds = [], dupExtra = 0, exactDupExtra = 0;
    records.forEach(function (r) {
      if (!plain(r) || typeof r.id !== 'string') return;
      if (seen[r.id]) {
        dupExtra++;
        if (dupIds.indexOf(r.id) === -1) dupIds.push(r.id);
        if (canonical(r) === canonical(seen[r.id])) exactDupExtra++;
      } else seen[r.id] = r;
    });
    add('duplicates', 'Duplicate record IDs', dupExtra ? 'fail' : 'pass', dupExtra,
      dupExtra ? dupExtra + ' extra cop' + (dupExtra === 1 ? 'y' : 'ies') + ' across ' + dupIds.length +
          ' ID(s); ' + exactDupExtra + ' deep-identical to the first copy (safe to remove with confirmation), ' +
          (dupExtra - exactDupExtra) + ' conflicting (report only, never auto-removed).'
        : 'Every record ID is unique.',
      dupIds);

    /* Date / time sanity */
    var dateBad = [], dateWarn = [], absurdAfter = addDays(today, 1826);
    records.forEach(function (r) {
      if (!plain(r)) return;
      var tag = typeof r.id === 'string' ? r.id : '(no id)';
      if (!dateValid(r.date)) dateBad.push(tag + ' (date ' + JSON.stringify(r.date) + ')');
      else if (r.date < '2000-01-01' || r.date > absurdAfter) dateBad.push(tag + ' (implausible date ' + r.date + ')');
      else if (r.date > today) dateWarn.push(tag + ' (future-dated ' + r.date + ')');
      if (r.time != null && r.time !== '' && (typeof r.time !== 'string' || !TIME_RE.test(r.time))) {
        dateBad.push(tag + ' (time ' + JSON.stringify(r.time) + ')');
      }
    });
    add('datetime', 'Date & time sanity',
      dateBad.length ? 'fail' : dateWarn.length ? 'warn' : 'pass',
      dateBad.length + dateWarn.length,
      dateBad.length ? dateBad.length + ' invalid or implausible date/time value(s). Report only — dates are never rewritten automatically.'
        : dateWarn.length ? dateWarn.length + ' future-dated record(s) (after ' + today + '); kept as recorded.'
        : 'All dates are real calendar dates, none absurdly in the future; times are HH:MM or blank.',
      dateBad.concat(dateWarn));

    /* Nest / season references */
    var refBad = [], refWarn = [];
    records.forEach(function (r) {
      if (!plain(r)) return;
      var tag = typeof r.id === 'string' ? r.id : '(no id)';
      if (!nestIds[r.nest]) refBad.push(tag + ' (unknown nest ' + JSON.stringify(r.nest) + ')');
      var se = seasonById[r.season];
      if (!se) refBad.push(tag + ' (unknown season ' + JSON.stringify(r.season) + ')');
      else if (dateValid(r.date) && dateValid(se.start) && dateValid(se.end) && (r.date < se.start || r.date > se.end)) {
        refWarn.push(tag + ' (outside season ' + se.start + ' to ' + se.end + ')');
      }
    });
    if (!nestIds[nb.nest]) refBad.push('selected nest ' + JSON.stringify(nb.nest) + ' missing');
    if (!seasonById[nb.season]) refBad.push('selected season ' + JSON.stringify(nb.season) + ' missing');
    add('references', 'Nest & season references',
      refBad.length ? 'fail' : refWarn.length ? 'warn' : 'pass',
      refBad.length + refWarn.length,
      refBad.length ? refBad.length + ' record(s) point at a nest/season that does not exist.'
        : refWarn.length ? refWarn.length + ' record(s) dated outside their season range.'
        : 'Every record points at a real nest and season, inside its season range.',
      refBad.concat(refWarn));

    /* Eggs / chicks numeric sanity */
    var numBad = [], numWarn = [];
    records.forEach(function (r) {
      if (!plain(r)) return;
      var tag = typeof r.id === 'string' ? r.id : '(no id)';
      ['eggs', 'chicks'].forEach(function (k) {
        var v = r[k];
        if (v == null) return;
        if (!Number.isInteger(v) || v < 0 || v > 99) numBad.push(tag + ' (' + k + '=' + JSON.stringify(v) + ')');
        else if (v > 12) numWarn.push(tag + ' (' + k + '=' + v + ', unusually high for a blackbird nest)');
      });
    });
    add('counts', 'Eggs & chicks numeric sanity',
      numBad.length ? 'fail' : numWarn.length ? 'warn' : 'pass',
      numBad.length + numWarn.length,
      numBad.length ? numBad.length + ' egg/chick value(s) are not whole numbers from 0 to 99.'
        : numWarn.length ? numWarn.length + ' unusually high count(s); kept as recorded.'
        : 'Egg/chick counts are blank or sensible whole numbers.',
      numBad.concat(numWarn));

    /* Genuine vs tester separation */
    add('tester', 'Genuine vs tester records', tester ? 'warn' : 'pass', tester,
      counts.genuine + ' genuine record(s), ' + tester + ' tester-flagged record(s). ' +
      (tester ? 'Tester-flagged records are excludable from genuine-only exports and are never counted as observations.'
              : 'No tester-flagged records in the notebook; Tester Mode data stays in separate tester_* storage.'));

    var status = checks.some(function (c) { return c.status === 'fail'; }) ? 'fail'
      : checks.some(function (c) { return c.status === 'warn'; }) ? 'warn' : 'pass';
    return { ok: status !== 'fail', status: status, today: today, checks: checks, counts: counts,
      exactDuplicateExtra: exactDupExtra, duplicateExtra: dupExtra };
  }

  /* The only safe repair: drop later copies that are deep-identical to the
     first record with the same ID. Conflicting same-ID records are kept.
     Returns a new records array; input is not mutated. Caller must confirm
     with the user first and persist through the app's normal save path. */
  function dedupeExact(records) {
    var first = {}, kept = [], removed = [];
    (Array.isArray(records) ? records : []).forEach(function (r) {
      if (plain(r) && typeof r.id === 'string' && first[r.id] &&
          canonical(r) === canonical(first[r.id])) { removed.push(r); return; }
      if (plain(r) && typeof r.id === 'string' && !first[r.id]) first[r.id] = r;
      kept.push(r);
    });
    return { records: kept, removed: removed };
  }

  /* Backup export object: the v11 notebook itself plus a `_backup` metadata
     block. Older builds ignore the extra block; this build verifies it. */
  function buildBackup(notebook, opts) {
    opts = opts || {};
    var nb = clone(stripBackupMeta(notebook));
    var records = Array.isArray(nb.records) ? nb.records : [];
    var tester = records.filter(isTesterRecord).length;
    nb._backup = {
      format: BACKUP_FORMAT,
      backupVersion: 1,
      app: 'OrnOps Nest Watch',
      appVersion: VERSION,
      exportedAt: opts.exportedAt || new Date().toISOString(),
      recordCount: records.length,
      genuineCount: records.length - tester,
      testerCount: tester,
      genuineOnly: !!opts.genuineOnly,
      checksum: checksumNotebook(nb)
    };
    return nb;
  }

  /* Import side: accept new backups (with `_backup`), old v11 backups
     (plain notebook, no metadata) and a wrapped {notebook: ...} shape.
     Returns the notebook with metadata stripped plus verification info.
     Throws only when a present checksum/count does not match. */
  function unwrapBackup(parsed) {
    var meta = null, nb = parsed;
    if (plain(parsed) && plain(parsed.notebook) && (parsed.format === BACKUP_FORMAT || plain(parsed._backup))) {
      meta = plain(parsed._backup) ? parsed._backup : parsed;
      nb = parsed.notebook;
    } else if (plain(parsed) && plain(parsed._backup)) {
      meta = parsed._backup;
      nb = stripBackupMeta(parsed);
    }
    var result = { notebook: nb, meta: meta, checksumStatus: meta ? 'absent' : 'legacy' };
    if (meta && typeof meta.checksum === 'string' && meta.checksum) {
      if (!plain(nb)) throw new Error('Backup checksum cannot be verified: notebook data is missing.');
      if (checksumNotebook(nb) !== meta.checksum) {
        throw new Error('Backup checksum mismatch — the file is corrupted or was edited after export. Nothing was imported.');
      }
      result.checksumStatus = 'verified';
    }
    if (meta && Number.isInteger(meta.recordCount) && plain(nb) && Array.isArray(nb.records) &&
        meta.recordCount !== nb.records.length) {
      throw new Error('Backup record count mismatch (' + meta.recordCount + ' declared, ' +
        nb.records.length + ' found). Nothing was imported.');
    }
    return result;
  }

  function isCorruptRaw(raw) {
    if (typeof raw !== 'string' || raw === '') return false;
    var parsed;
    try { parsed = JSON.parse(raw); } catch (e) { return true; }
    if (!plain(parsed) || parsed.version !== 11) return true;
    if (!['nests', 'records', 'seasons', 'starred', 'pins', 'cameras'].every(function (k) { return Array.isArray(parsed[k]); })) return true;
    if (!plain(parsed.prefs)) return true;
    var ids = {};
    for (var i = 0; i < parsed.records.length; i++) {
      var r = parsed.records[i];
      if (!plain(r) || typeof r.id !== 'string') return true;
      if (ids[r.id]) return true; /* duplicate IDs make the notebook unloadable */
      ids[r.id] = 1;
    }
    return false;
  }

  function storageOrNull(storage) {
    if (storage) return storage;
    try { return window.localStorage; } catch (e) { return null; }
  }

  function listQuarantine(storage) {
    var store = storageOrNull(storage), out = [];
    if (!store) return out;
    try {
      for (var i = 0; i < store.length; i++) {
        var k = store.key(i);
        if (k && k.indexOf(QUARANTINE_PREFIX) === 0) {
          var v = store.getItem(k);
          out.push({ key: k, bytes: v ? v.length : 0 });
        }
      }
    } catch (e) {}
    return out.sort(function (a, b) { return a.key < b.key ? -1 : 1; });
  }

  /* Preserve a corrupt stored notebook under a timestamped quarantine key.
     Copy only — the original key is left exactly as found. Identical blobs
     are quarantined once. */
  function quarantineCorrupt(raw, storage) {
    var store = storageOrNull(storage);
    if (!store || !isCorruptRaw(raw)) return null;
    try {
      var existing = listQuarantine(store);
      for (var i = 0; i < existing.length; i++) {
        if (store.getItem(existing[i].key) === raw) {
          return { key: existing[i].key, created: false };
        }
      }
      var stamp = new Date().toISOString().replace(/[:.]/g, '-');
      var key = QUARANTINE_PREFIX + stamp;
      var n = 2;
      while (store.getItem(key) !== null) { key = QUARANTINE_PREFIX + stamp + '-' + n; n++; }
      store.setItem(key, raw);
      return { key: key, created: true };
    } catch (e) { return null; }
  }

  var api = {
    version: VERSION,
    notebookKey: NOTEBOOK_KEY,
    quarantinePrefix: QUARANTINE_PREFIX,
    canonical: canonical,
    hashString: hashString,
    checksumNotebook: checksumNotebook,
    isTesterRecord: isTesterRecord,
    validateNotebook: validateNotebook,
    dedupeExact: dedupeExact,
    buildBackup: buildBackup,
    unwrapBackup: unwrapBackup,
    isCorruptRaw: isCorruptRaw,
    quarantineCorrupt: quarantineCorrupt,
    listQuarantine: listQuarantine,
    lastQuarantine: null
  };

  if (typeof window !== 'undefined') {
    window.SuiteDataAssurance = api;
    /* Run before the observation seed and the app read the notebook:
       preserve a corrupt blob first, touch nothing else. */
    try {
      var raw = window.localStorage.getItem(NOTEBOOK_KEY);
      if (raw) api.lastQuarantine = quarantineCorrupt(raw);
    } catch (e) {}
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
