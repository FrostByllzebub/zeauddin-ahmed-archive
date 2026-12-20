import assert from 'node:assert/strict';

export const backupTables = Object.freeze(['audit_events','comments','editorial_requests','memories','memory_events','memory_rate_limits','memory_requests','memory_submissions','publication_occurrences','sources','works','performance_counts']);
const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());

// Historical snapshots predate performance_counts; distinguish them explicitly.
export function validateBackupSnapshot(data) {
  assert(data && data.format===1 && data.tables && typeof data.tables==='object' && !Array.isArray(data.tables),'Invalid backup envelope');
  const names=Object.keys(data.tables),legacy=backupTables.filter(n=>n!=='performance_counts');
  const expected=data.expectedTables ?? (same(names,legacy)?legacy:backupTables);
  assert(Array.isArray(expected)&&new Set(expected).size===expected.length,'Invalid table inventory');
  assert(same(expected,backupTables)||(!data.expectedTables&&same(expected,legacy)),'Unsupported snapshot table inventory');
  assert(same(names,expected),'Missing or unexpected backup tables');
  const tables={};
  for(const name of names){
    const page=data.tables[name];
    if(!Array.isArray(page)){
      const projection=page?.model_projection;
      assert(projection && projection.truncated===false && projection.truncated_values===false && projection.omitted_columns===false && projection.omitted_rows===false && projection.next_offset===null,'Incomplete table projection');
    }
    const rows=Array.isArray(page)?page:page.rows;
    assert(Array.isArray(rows),'Invalid table rows');
    for(const row of rows)assert(row&&typeof row==='object'&&!Array.isArray(row)&&Object.keys(row).length>0,'Invalid backup row');
    if(data.rowCounts)assert(data.rowCounts[name]===rows.length,'Backup row count mismatch');
    tables[name]=rows;
  }
  if(data.rowCounts)assert(same(Object.keys(data.rowCounts),expected),'Incomplete row-count inventory');
  if(data.schema){
    assert(Array.isArray(data.schema),'Invalid schema inventory');
    const tableNames=data.schema.filter(r=>r.type==='table').map(r=>r.name);
    assert(same(tableNames,expected),'Missing or unexpected schema tables');
    for(const row of data.schema)assert(['table','index'].includes(row.type)&&typeof row.sql==='string'&&typeof row.name==='string','Invalid schema entry');
  }
  return {tables,expectedTables:expected,scope:expected.length===backupTables.length?'current-12-table-snapshot':'historical-11-table-snapshot'};
}
