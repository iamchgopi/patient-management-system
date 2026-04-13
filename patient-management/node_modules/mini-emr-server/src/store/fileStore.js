import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const runtimeDataPath = path.resolve(__dirname, "../../data/runtime-data.json");

const EMPTY_STATE = {
  patients: [],
  appointments: [],
  prescriptions: [],
  catalog: null,
  counters: {
    patient: 0,
    appointment: 0,
    prescription: 0,
    catalog: 0
  }
};

let statePromise;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

async function loadState() {
  if (!statePromise) {
    statePromise = fs
      .readFile(runtimeDataPath, "utf-8")
      .then((raw) => JSON.parse(raw))
      .catch(() => clone(EMPTY_STATE));
  }

  return statePromise;
}

async function persistState(state) {
  await fs.writeFile(runtimeDataPath, JSON.stringify(state, null, 2));
}

function matchesFilter(item, filter = {}) {
  return Object.entries(filter).every(([key, expected]) => {
    const actual = item[key];
    if (actual instanceof Date) return actual.toISOString() === new Date(expected).toISOString();
    return String(actual) === String(expected);
  });
}

function sortItems(items, sortSpec = {}) {
  const [[key, direction = 1] = []] = Object.entries(sortSpec);
  if (!key) return [...items];

  return [...items].sort((left, right) => {
    const a = left[key];
    const b = right[key];
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    return a > b ? direction : a < b ? -direction : 0;
  });
}

export async function count(collectionName) {
  const state = await loadState();
  return collectionName === "catalog" ? (state.catalog ? 1 : 0) : state[collectionName].length;
}

export async function resetCollections(collectionNames) {
  const state = await loadState();
  for (const collectionName of collectionNames) {
    if (collectionName === "catalog") {
      state.catalog = null;
      state.counters.catalog = 0;
    } else {
      state[collectionName] = [];
      const counterKey = collectionName.slice(0, -1);
      state.counters[counterKey] = 0;
    }
  }
  await persistState(state);
}

export async function insertOne(collectionName, payload, factory = (item) => item) {
  const state = await loadState();
  const counterKey = collectionName === "catalog" ? "catalog" : collectionName.slice(0, -1);
  const id = String(++state.counters[counterKey]);
  const record = {
    ...clone(payload),
    _id: id
  };

  if (collectionName === "catalog") {
    state.catalog = record;
  } else {
    state[collectionName].push(record);
  }

  await persistState(state);
  return factory(clone(record));
}

export async function insertMany(collectionName, payloads, factory = (item) => item) {
  const created = [];
  for (const payload of payloads) {
    created.push(await insertOne(collectionName, payload, factory));
  }
  return created;
}

export function findMany(collectionName, filter, factory = (item) => item) {
  const promise = loadState().then((state) => {
    const items = collectionName === "catalog" ? (state.catalog ? [state.catalog] : []) : state[collectionName];
    return clone(items.filter((item) => matchesFilter(item, filter)));
  });

  return {
    sort(sortSpec) {
      return promise.then((items) => sortItems(items, sortSpec).map((item) => factory(item)));
    },
    then(resolve, reject) {
      return promise.then((items) => items.map((item) => factory(item))).then(resolve, reject);
    }
  };
}

export async function findOne(collectionName, filter, factory = (item) => item) {
  const items = await findMany(collectionName, filter);
  return items[0] ? factory(items[0]) : null;
}

export async function updateOne(collectionName, filter, updates, factory = (item) => item) {
  const state = await loadState();
  const items = collectionName === "catalog" ? (state.catalog ? [state.catalog] : []) : state[collectionName];
  const index = items.findIndex((item) => matchesFilter(item, filter));
  if (index === -1) return null;

  const current = items[index];
  const next = { ...current, ...clone(updates), _id: current._id };

  if (collectionName === "catalog") {
    state.catalog = next;
  } else {
    state[collectionName][index] = next;
  }

  await persistState(state);
  return factory(clone(next));
}

export async function replaceOne(collectionName, id, payload, factory = (item) => item) {
  const state = await loadState();
  const items = collectionName === "catalog" ? (state.catalog ? [state.catalog] : []) : state[collectionName];
  const index = items.findIndex((item) => String(item._id) === String(id));
  if (index === -1) return null;

  const next = { ...clone(payload), _id: String(id) };

  if (collectionName === "catalog") {
    state.catalog = next;
  } else {
    state[collectionName][index] = next;
  }

  await persistState(state);
  return factory(clone(next));
}

export async function deleteOne(collectionName, filter, factory = (item) => item) {
  const state = await loadState();
  const items = collectionName === "catalog" ? (state.catalog ? [state.catalog] : []) : state[collectionName];
  const index = items.findIndex((item) => matchesFilter(item, filter));
  if (index === -1) return null;

  const [removed] =
    collectionName === "catalog" ? [state.catalog] : state[collectionName].splice(index, 1);
  if (collectionName === "catalog") {
    state.catalog = null;
  }

  await persistState(state);
  return removed ? factory(clone(removed)) : null;
}
