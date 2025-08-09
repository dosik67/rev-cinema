import { openDB } from 'idb'

const DB_NAME = 'movie-db'
const STORE = 'user_movies'
let db

export async function openDBClient(){
  db = await openDB(DB_NAME, 1, {
    upgrade(db){
      if(!db.objectStoreNames.contains(STORE)){
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('by-added', 'addedAt')
      }
    }
  })
  return db
}

export async function putEntry(id, data){
  if(!db) await openDBClient()
  const existing = await db.get(STORE, id) || {}
  const merged = { ...existing, ...data, id: id }
  await db.put(STORE, merged)
  return merged
}

export async function getEntry(id){
  if(!db) await openDBClient()
  return await db.get(STORE, id)
}

export async function deleteEntry(id){
  if(!db) await openDBClient()
  return await db.delete(STORE, id)
}

export async function getAllEntries(){
  if(!db) await openDBClient()
  return await db.getAll(STORE)
}

export async function exportAll(){
  const all = await getAllEntries()
  return JSON.stringify(all, null, 2)
}

export async function importAll(json){
  const arr = Array.isArray(json) ? json : JSON.parse(json)
  for(const item of arr){
    if(item && item.id) await putEntry(item.id, item)
  }
  return true
}
