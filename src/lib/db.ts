import initSqlJs, { type Database as RawDatabase, type SqlJsStatic } from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataDir = path.join(root, 'data');
const dbPath = path.join(dataDir, 'change-requests.sqlite');
type Row = Record<string, any>;
export type AppDatabase = {
 exec(sql:string): void;
 prepare(sql:string): { get(...params:any[]): any; all(...params:any[]): any[]; run(...params:any[]): {lastInsertRowid:number;changes:number} };
 save(): void;
};
const globalForDb = globalThis as unknown as { crDbPromise?: Promise<AppDatabase> };

function wrap(raw:RawDatabase):AppDatabase {
 return {
  exec:(sql)=>{raw.exec(sql)},
  prepare:(sql)=>({
   get:(...params:any[])=>{const stmt=raw.prepare(sql);stmt.bind(bindValues(sql,params));const found=stmt.step();const row=found?stmt.getAsObject():undefined;stmt.free();return row},
   all:(...params:any[])=>{const stmt=raw.prepare(sql);stmt.bind(bindValues(sql,params));const rows:Row[]=[];while(stmt.step())rows.push(stmt.getAsObject());stmt.free();return rows},
   run:(...params:any[])=>{const stmt=raw.prepare(sql);stmt.bind(bindValues(sql,params));while(stmt.step()){}stmt.free();const changes=raw.getRowsModified();return {lastInsertRowid:Number(raw.exec('SELECT last_insert_rowid() AS id')[0]?.values[0]?.[0]||0),changes}}
  }),
  save:()=>{fs.mkdirSync(dataDir,{recursive:true});fs.writeFileSync(dbPath,Buffer.from(raw.export()))}
 };
}
function bindValues(sql:string,args:any[]):any[]{
 const first=args[0];if(args.length===1&&first&&typeof first==='object'&&!Array.isArray(first)){const names=sql.match(/[@:$][A-Za-z_][A-Za-z0-9_]*/g)||[];return names.map(name=>first[name.replace(/^[:@$]/,'')]??null)}return args;
}
export function getDb():Promise<AppDatabase>{
 if(!globalForDb.crDbPromise)globalForDb.crDbPromise=(async()=>{
  fs.mkdirSync(dataDir,{recursive:true});
  const SQL:SqlJsStatic=await initSqlJs({locateFile:file=>path.join(root,'node_modules','sql.js','dist',file)});
  const raw=fs.existsSync(dbPath)?new SQL.Database(new Uint8Array(fs.readFileSync(dbPath))):new SQL.Database();
  raw.run('PRAGMA foreign_keys = ON');
  const database=wrap(raw);
  database.exec(`
CREATE TABLE IF NOT EXISTS change_requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT, cr_number TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
 summary TEXT DEFAULT '', requester TEXT DEFAULT '', business_area TEXT DEFAULT '', priority TEXT NOT NULL DEFAULT 'Medium',
 status TEXT NOT NULL DEFAULT 'Received', target_release TEXT DEFAULT '', target_date TEXT DEFAULT '',
 assumptions TEXT DEFAULT '', scope_in TEXT DEFAULT '', scope_out TEXT DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cr_documents (
 id INTEGER PRIMARY KEY AUTOINCREMENT, change_request_id INTEGER NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
 document_type TEXT NOT NULL DEFAULT 'Other', file_name TEXT NOT NULL, file_path TEXT NOT NULL, version TEXT DEFAULT '',
 received_at TEXT DEFAULT '', notes TEXT DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS clarifications (
 id INTEGER PRIMARY KEY AUTOINCREMENT, change_request_id INTEGER NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
 question TEXT NOT NULL, answer TEXT DEFAULT '', asked_to TEXT DEFAULT '', decision_owner TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'Open',
 asked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, answered_at TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS estimates (
 id INTEGER PRIMARY KEY AUTOINCREMENT, change_request_id INTEGER NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
 version INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL DEFAULT 'Draft', total_effort REAL NOT NULL DEFAULT 0,
 effort_unit TEXT NOT NULL DEFAULT 'hours', assumptions TEXT DEFAULT '', approved_by TEXT DEFAULT '', approved_at TEXT DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(change_request_id, version)
);
CREATE TABLE IF NOT EXISTS estimate_items (
 id INTEGER PRIMARY KEY AUTOINCREMENT, estimate_id INTEGER NOT NULL REFERENCES estimates(id) ON DELETE CASCADE,
 task_name TEXT NOT NULL, role TEXT DEFAULT '', effort REAL NOT NULL DEFAULT 0, effort_unit TEXT NOT NULL DEFAULT 'hours', notes TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS breakdown_items (
 id INTEGER PRIMARY KEY AUTOINCREMENT, change_request_id INTEGER NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
 title TEXT NOT NULL, description TEXT DEFAULT '', item_type TEXT NOT NULL DEFAULT 'Development', status TEXT NOT NULL DEFAULT 'Not started',
 sort_order INTEGER NOT NULL DEFAULT 0, dependency_notes TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS applications (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, description TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS modules (
 id INTEGER PRIMARY KEY AUTOINCREMENT, application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
 name TEXT NOT NULL, description TEXT DEFAULT '', UNIQUE(application_id, name)
);
CREATE TABLE IF NOT EXISTS cr_technical_impacts (
 id INTEGER PRIMARY KEY AUTOINCREMENT, change_request_id INTEGER NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
 application_id INTEGER NOT NULL REFERENCES applications(id), module_id INTEGER REFERENCES modules(id), impact_type TEXT NOT NULL DEFAULT 'Changed', impact_notes TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS deployments (
 id INTEGER PRIMARY KEY AUTOINCREMENT, change_request_id INTEGER NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
 environment TEXT NOT NULL DEFAULT 'Production', release_version TEXT DEFAULT '', planned_at TEXT DEFAULT '', deployed_at TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'Planned', rollback_plan TEXT DEFAULT '', post_deployment_checks TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS deployment_steps (
 id INTEGER PRIMARY KEY AUTOINCREMENT, deployment_id INTEGER NOT NULL REFERENCES deployments(id) ON DELETE CASCADE,
 sort_order INTEGER NOT NULL DEFAULT 0, title TEXT NOT NULL, instructions TEXT DEFAULT '', owner TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'Pending'
);
CREATE TABLE IF NOT EXISTS status_history (
 id INTEGER PRIMARY KEY AUTOINCREMENT, change_request_id INTEGER NOT NULL REFERENCES change_requests(id) ON DELETE CASCADE,
 from_status TEXT DEFAULT '', to_status TEXT NOT NULL, changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, note TEXT DEFAULT ''
);
`);
  database.save();return database;
 })();
 return globalForDb.crDbPromise;
}

export const STATUSES = ['Received', 'Under analysis', 'Clarification needed', 'Estimated', 'Approved', 'In development', 'Testing', 'Ready to deploy', 'Deployed', 'On hold', 'Rejected'] as const;
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;

export type ChangeRequest = {
 id: number; cr_number: string; title: string; summary: string; requester: string; business_area: string;
 priority: string; status: string; target_release: string; target_date: string; assumptions: string;
 scope_in: string; scope_out: string; created_at: string; updated_at: string;
};

export function nextCrNumber(db:AppDatabase) {
 const year = new Date().getFullYear();
 const row = db.prepare("SELECT COUNT(*) as n FROM change_requests WHERE cr_number LIKE ?").get(`CR-${year}-%`) as {n:number};
 return `CR-${year}-${String(row.n + 1).padStart(3, '0')}`;
}
