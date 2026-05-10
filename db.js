if ( typeof Blob !== 'undefined' && input instanceof Blob) {
input = Buffer.from (await input.arrayBuffer ());
}
if (! Buffer.isBuffer (input)) {
input = Buffer.from (String(input));
}
return createHash ('sha256').update(input).digest('hex');
async function loadSnapshot () {
try {
const raw = await fs.readFile (SNAPSHOT_FILE, 'utf8');
const parsed = JSON.parse (raw);
return Array.isArray (parsed) ? parsed: [];
} catch (error) {
if ( error.code === 'ENOENT') {
return [];
}
throw error;
}
}
async function persistUsers (collection) {
await fs.mkdir (DATA_DIR, { recursive: true });
const docs = await collection.find ().exec();
const users = docs.map ((doc) => doc.toJSON ());
await fs.writeFile (SNAPSHOT_FILE, JSON.stringify (users, null, 2), 'utf8');
}
async function initDatabase () {
const storage = wrappedValidateAjvStorage ({
storage: getRxStorageMemory ()
});
const db = await createRxDatabase ({
name: 'tp7-rxdb-memory',
storage,
eventReduce : true,
multiInstance : false,
hashFunction
});
await db.addCollections ({
users: { schema: userSchema }
});
const initialUsers = await loadSnapshot ();
if ( initialUsers.length > 0) {
await db.users.bulkInsert ( initialUsers );
}
return {
db ,
users: db.users ,
persistUsers ,
createId : () => randomUUID ()
};
}
module.exports = initDatabase ();