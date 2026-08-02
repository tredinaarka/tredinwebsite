import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URL;
const dbName = process.env.DB_NAME;

let client;
let clientPromise;

if (!global._mongoClientPromise && uri) {
  client = new MongoClient(uri);
  global._mongoClientPromise = client.connect();
}
clientPromise = global._mongoClientPromise;

function createMemoryCollection(name) {
  const store = globalThis.__tredMemoryCollections || (globalThis.__tredMemoryCollections = {});
  const items = store[name] || (store[name] = []);

  return {
    async insertOne(doc) {
      items.unshift(doc);
      return { insertedId: doc.id || `memory-${items.length}` };
    },
    async updateOne(filter, update) {
      const target = items.find((item) => {
        return Object.entries(filter).every(([key, value]) => item[key] === value);
      });
      if (target && update?.$set) {
        Object.assign(target, update.$set);
      }
      return { matchedCount: target ? 1 : 0, modifiedCount: target ? 1 : 0 };
    },
    find(query = {}) {
      let results = items.filter((item) => {
        return Object.entries(query).every(([key, value]) => item[key] === value);
      });

      return {
        sort(sortSpec = {}) {
          const keys = Object.keys(sortSpec);
          if (keys.length === 0) return this;
          results = [...results].sort((a, b) => {
            for (const key of keys) {
              const dir = sortSpec[key] === -1 ? -1 : 1;
              const left = a[key] ?? '';
              const right = b[key] ?? '';
              if (left < right) return -1 * dir;
              if (left > right) return 1 * dir;
            }
            return 0;
          });
          return this;
        },
        limit(count) {
          results = results.slice(0, count);
          return this;
        },
        async toArray() {
          return results;
        },
      };
    },
  };
}

function createMemoryDb() {
  return {
    collection(name) {
      return createMemoryCollection(name);
    },
  };
}

export async function getDb() {
  if (!uri || !dbName) {
    return createMemoryDb();
  }

  if (!clientPromise) {
    throw new Error('MongoDB client has not been initialized.');
  }

  const c = await clientPromise;
  return c.db(dbName);
}
