'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ServerStackIcon, CommandLineIcon, PlusIcon, PencilIcon, TrashIcon,
  ChevronLeftIcon, ChevronRightIcon, XMarkIcon,
  ArrowsUpDownIcon, PlayIcon, TableCellsIcon, ExclamationTriangleIcon,
  CheckCircleIcon, EyeIcon, EyeSlashIcon
} from '@heroicons/react/24/outline';
import { ImageUploader } from '@/components/ui/ImageUploader';

interface ColumnInfo { cid: number; name: string; type: string; notnull: number; pk: number; }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RowData = Record<string, any>;

const PER_PAGE = 25;
const SENSITIVE_COLS = ['password'];
const LARGE_TEXT_COLS = ['description', 'comment'];

function isJsonString(v: unknown): boolean {
  if (typeof v !== 'string') return false;
  const t = v.trim();
  return (t.startsWith('[') && t.endsWith(']')) || (t.startsWith('{') && t.endsWith('}'));
}

function formatCellValue(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (isJsonString(v)) {
    const s = v as string;
    try { return JSON.stringify(JSON.parse(s), null, 1); } catch { return s; }
  }
  return String(v);
}

function guessFieldType(col: ColumnInfo): 'string' | 'number' | 'textarea' | 'json' | 'password' | 'images' {
  const n = col.name;
  if (SENSITIVE_COLS.includes(n)) return 'password';
  const t = col.type.toUpperCase();
  if (['INTEGER', 'REAL', 'NUMERIC'].includes(t) && !['id', 'rowid', 'createdAt', 'updatedAt'].includes(n)) return 'number';
  if (n === 'id') return 'string';
  if (LARGE_TEXT_COLS.includes(n)) return 'textarea';
  if (n === 'images') return 'images';
  if (['tags', 'specifications', 'shippingAddress'].includes(n)) return 'json';
  if (['inStock', 'featured'].includes(n)) return 'number';
  if (t.includes('TEXT') && (n.includes('At') || n.includes('Date') || n.includes('Time'))) return 'string';
  if (t.includes('TEXT') && n.length > 20) return 'textarea';
  return 'string';
}

export default function DatabaseManager() {
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [rows, setRows] = useState<RowData[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'browse' | 'sql'>('browse');
  const [sqlQuery, setSqlQuery] = useState('');
  const [sqlResults, setSqlResults] = useState<{ data?: RowData[]; count?: number; changes?: number; error?: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [modalData, setModalData] = useState<RowData>({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 2000); };

  useEffect(() => {
    fetch('/api/admin/db?action=tables')
      .then(r => r.json())
      .then(json => {
        setTables(json.tables);
        if (json.tables.length > 0) setSelectedTable(json.tables[0]);
      })
      .catch(() => setError('Failed to fetch tables'));
  }, []);

  useEffect(() => {
    if (!selectedTable) return;
    const table = selectedTable;
    fetch(`/api/admin/db?action=table-info&table=${table}`)
      .then(r => r.json())
      .then(json => {
        if (json.error) { setError(json.error); return; }
        setColumns(json.columns);
        setTotalRows(json.rowCount);
      }).catch(() => setError('Failed to fetch table info'));
    fetch(`/api/admin/db?action=data&table=${table}&page=1&perPage=${PER_PAGE}`)
      .then(r => r.json())
      .then(json => {
        if (json.error) { setError(json.error); return; }
        setRows(json.data);
        setTotalRows(json.total);
        setPage(1);
      }).catch(() => setError('Failed to fetch data'));
  }, [selectedTable]);

  useEffect(() => {
    if (!selectedTable) return;
    fetch(`/api/admin/db?action=data&table=${selectedTable}&page=${page}&perPage=${PER_PAGE}`)
      .then(r => r.json())
      .then(json => {
        if (json.error) { setError(json.error); return; }
        setRows(json.data);
        setTotalRows(json.total);
      })
      .catch(() => setError('Failed to fetch data'));
  }, [page, selectedTable]);

  const totalPages = Math.ceil(totalRows / PER_PAGE);

  function reloadData() {
    setLoading(true);
    setError('');
    Promise.all([
      selectedTable && fetch(`/api/admin/db?action=table-info&table=${selectedTable}`).then(r => r.json()).then(json => {
        if (json.error) { setError(json.error); return; }
        setColumns(json.columns);
        setTotalRows(json.rowCount);
      }),
      selectedTable && fetch(`/api/admin/db?action=data&table=${selectedTable}&page=${page}&perPage=${PER_PAGE}`).then(r => r.json()).then(json => {
        if (json.error) { setError(json.error); return; }
        setRows(json.data);
        setTotalRows(json.total);
      }),
    ]).catch(() => setError('Failed to reload')).finally(() => setLoading(false));
  }

  async function handleSave() {
    setSaveLoading(true);
    setError('');
    try {
      const apiAction = modalMode === 'edit' ? 'update' : 'insert';
      const payload: Record<string, unknown> = { action: apiAction, table: selectedTable, data: modalData };
      if (apiAction === 'update') payload.id = modalData.id;
      const res = await fetch('/api/admin/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const json = await res.json();
      if (json.error) { setError(json.error); return; }
      setModalOpen(false);
      showSuccess(modalMode === 'add' ? 'Row created' : 'Row updated');
      reloadData();
    } catch { setError('Save failed'); }
    finally { setSaveLoading(false); }
  }

  async function handleDelete(id: string) {
    setError('');
    try {
      const res = await fetch('/api/admin/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete', table: selectedTable, id }) });
      const json = await res.json();
      if (json.error) { setError(json.error); return; }
      setDeleteConfirm(null);
      showSuccess('Row deleted');
      reloadData();
    } catch { setError('Delete failed'); }
  }

  async function handleRunQuery() {
    if (!sqlQuery.trim()) return;
    setSqlResults(null);
    setError('');
    try {
      const res = await fetch('/api/admin/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'query', sql: sqlQuery }) });
      const json = await res.json();
      if (json.error) { setSqlResults({ error: json.error }); return; }
      setSqlResults(json);
    } catch { setSqlResults({ error: 'Query failed' }); }
  }

  function openAddModal() {
    const defaults: RowData = {};
    columns.forEach(c => {
      if (c.name === 'id') defaults[c.name] = '';
      else if (c.name === 'createdAt' || c.name === 'updatedAt') defaults[c.name] = new Date().toISOString().split('T')[0];
      else if (c.type.toUpperCase().includes('INT')) defaults[c.name] = 0;
      else if (c.type.toUpperCase().includes('REAL')) defaults[c.name] = 0;
      else defaults[c.name] = '';
    });
    setModalData(defaults);
    setModalMode('add');
    setModalOpen(true);
  }

  function openEditModal(row: RowData) {
    const editRow: RowData = {};
    columns.forEach(c => {
      const v = row[c.name];
      if (isJsonString(v)) {
        try { editRow[c.name] = JSON.stringify(JSON.parse(v), null, 2); }
        catch { editRow[c.name] = v; }
      } else {
        editRow[c.name] = v ?? '';
      }
    });
    setModalData(editRow);
    setModalMode('edit');
    setModalOpen(true);
  }

  function renderCell(v: unknown, col: string): string {
    if (v === null || v === undefined) return '';
    if (SENSITIVE_COLS.includes(col) && !showPasswords) return '••••••••';
    if (isJsonString(v)) {
      const s = v as string;
      try {
        const p = JSON.parse(s);
        if (Array.isArray(p)) return p.join(', ');
        if (typeof p === 'object') return JSON.stringify(p);
        return String(p);
      } catch { return s; }
    }
    return String(v).length > 60 ? String(v).slice(0, 60) + '...' : String(v);
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 h-full flex flex-col">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Database Manager</h1>
        <p className="text-gray-500 mt-1">Browse, edit, and query your database</p>
      </motion.div>

      <AnimatePresence>
        {successMsg && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="mt-4 flex items-center gap-2 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-xl border border-emerald-200 dark:border-emerald-800">
            <CheckCircleIcon className="w-5 h-5" /> {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-4 mt-6 flex-1 min-h-0">
        {/* Sidebar */}
        <div className="hidden sm:flex w-52 flex-col shrink-0 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-3 border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <TableCellsIcon className="w-4 h-4" /> Tables
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {tables.map(t => (
              <button key={t} onClick={() => { setSelectedTable(t); setActiveTab('browse'); }}
                className={`w-full text-left px-3 py-2 text-sm rounded-xl transition-all ${selectedTable === t && activeTab === 'browse'
                  ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 font-medium'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                <ServerStackIcon className="w-4 h-4 inline mr-2 -mt-0.5" />{t}
              </button>
            ))}
          </div>
          <div className="p-2 border-t border-gray-100 dark:border-gray-700">
            <button onClick={() => setActiveTab('sql')}
              className={`w-full text-left px-3 py-2 text-sm rounded-xl transition-all ${activeTab === 'sql'
                ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 font-medium'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
              <CommandLineIcon className="w-4 h-4 inline mr-2 -mt-0.5" /> SQL Query
            </button>
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          {activeTab === 'browse' && selectedTable && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedTable}</h2>
                  <p className="text-sm text-gray-500">{totalRows} rows</p>
                </div>
                <div className="flex items-center gap-2">
                  {columns.some(c => SENSITIVE_COLS.includes(c.name)) && (
                    <button onClick={() => setShowPasswords(p => !p)}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all">
                      {showPasswords ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                    </button>
                  )}
                  <button onClick={openAddModal}
                    className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-xl transition-all shadow-sm">
                    <PlusIcon className="w-4 h-4" /> Add Row
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col min-h-0">
                {error && (
                  <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm border-b border-red-100 dark:border-red-800">
                    <ExclamationTriangleIcon className="w-4 h-4 shrink-0" /> {error}
                  </div>
                )}
                <div className="overflow-auto flex-1">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                        {columns.map(c => c.name !== 'rowid' && (
                          <th key={c.name} className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider whitespace-nowrap">
                            <div className="flex items-center gap-1">{c.name} <ArrowsUpDownIcon className="w-3 h-3" /></div>
                          </th>
                        ))}
                        <th className="px-4 py-3 text-right font-medium text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider w-24">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan={columns.length + 1} className="px-4 py-12 text-center text-gray-400">
                          <div className="animate-spin w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full mx-auto" />
                        </td></tr>
                      ) : rows.length === 0 ? (
                        <tr><td colSpan={columns.length + 1} className="px-4 py-12 text-center text-gray-400">No rows found</td></tr>
                      ) : rows.map((row, i) => (
                        <tr key={row.id || i} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                          {columns.map(c => c.name !== 'rowid' && (
                            <td key={c.name} className="px-4 py-3 text-gray-700 dark:text-gray-300 max-w-[250px] truncate" title={String(row[c.name] ?? '')}>
                              {renderCell(row[c.name], c.name)}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => openEditModal(row)}
                                className="p-1.5 text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-lg transition-all">
                                <PencilIcon className="w-4 h-4" />
                              </button>
                              <button onClick={() => setDeleteConfirm(row.id)}
                                className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                    <div className="flex items-center gap-2">
                      <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                        className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 disabled:opacity-30 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                        <ChevronLeftIcon className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[4ch] text-center">{page}</span>
                      <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                        className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 disabled:opacity-30 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                        <ChevronRightIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'sql' && (
            <div className="flex flex-col gap-4 h-full">
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">SQL Query</label>
                <textarea value={sqlQuery} onChange={e => setSqlQuery(e.target.value)}
                  placeholder="SELECT * FROM users;"
                  className="w-full h-32 px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-mono text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-y" />
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-gray-400">Supports SELECT, INSERT, UPDATE, DELETE, PRAGMA</span>
                  <button onClick={handleRunQuery}
                    className="flex items-center gap-1.5 px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-xl transition-all shadow-sm">
                    <PlayIcon className="w-4 h-4" /> Run
                  </button>
                </div>
              </div>

              {sqlResults && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="flex-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col min-h-0">
                  {sqlResults.error ? (
                    <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm">
                      <ExclamationTriangleIcon className="w-4 h-4 shrink-0" /> {sqlResults.error}
                    </div>
                  ) : sqlResults.data ? (
                    <>
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-sm text-gray-500">
                        {sqlResults.count} row{sqlResults.count !== 1 ? 's' : ''} returned
                      </div>
                      <div className="overflow-auto flex-1">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                              {sqlResults.data.length > 0 && Object.keys(sqlResults.data[0]).filter(k => k !== 'rowid').map(k => (
                                <th key={k} className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider whitespace-nowrap">{k}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {sqlResults.data.map((row, i) => (
                              <tr key={i} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                {Object.entries(row).filter(([k]) => k !== 'rowid').map(([k, v]) => (
                                  <td key={k} className="px-4 py-3 text-gray-700 dark:text-gray-300 max-w-[250px] truncate" title={String(v ?? '')}>
                                    {formatCellValue(v)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <div className="px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                      <CheckCircleIcon className="w-4 h-4" /> Query executed. {sqlResults.changes} row{sqlResults.changes !== 1 ? 's' : ''} affected.
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 max-h-[85vh] flex flex-col"
              onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {modalMode === 'add' ? 'Add Row' : 'Edit Row'}
                </h3>
                <button onClick={() => setModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-y-auto p-6 space-y-4 flex-1">
                {columns.filter(c => c.name !== 'rowid').map(col => {
                  const ft = guessFieldType(col);
                  const val = modalData[col.name] ?? '';
                  const isId = col.name === 'id' && modalMode === 'edit';

                  return (
                    <div key={col.name}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {col.name}
                        <span className="text-xs text-gray-400 ml-2">({col.type})</span>
                        {col.pk === 1 && <span className="text-xs text-amber-500 ml-1">PK</span>}
                      </label>
                      {ft === 'textarea' ? (
                        <textarea value={val} onChange={e => setModalData(d => ({ ...d, [col.name]: e.target.value }))}
                          className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-y h-24" />
                      ) : ft === 'json' ? (
                        <textarea value={val} onChange={e => setModalData(d => ({ ...d, [col.name]: e.target.value }))}
                          className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-mono text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-y h-24" />
                      ) : ft === 'images' ? (
                        <ImageUploader images={(() => { try { const p = JSON.parse(val || '[]'); return Array.isArray(p) ? p : [String(p)]; } catch { return val ? [val] : []; } })()}
                          onChange={imgs => setModalData(d => ({ ...d, [col.name]: JSON.stringify(imgs) }))} />
                      ) : ft === 'password' ? (
                        <input type="text" value={val} onChange={e => setModalData(d => ({ ...d, [col.name]: e.target.value }))}
                          className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500" />
                      ) : ft === 'number' ? (
                        <input type="number" step="any" value={val} onChange={e => setModalData(d => ({ ...d, [col.name]: e.target.value }))}
                          className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500" />
                      ) : (
                        <input type="text" value={val} onChange={e => setModalData(d => ({ ...d, [col.name]: e.target.value }))}
                          readOnly={isId}
                          className={`w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500 ${isId ? 'opacity-50 cursor-not-allowed' : ''}`} />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-700">
                <button onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all">
                  Cancel
                </button>
                <button onClick={handleSave} disabled={saveLoading}
                  className="flex items-center gap-1.5 px-5 py-2 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white text-sm font-medium rounded-xl transition-all shadow-sm">
                  {saveLoading ? <><div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Saving</> : 'Save'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setDeleteConfirm(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-6 text-center"
              onClick={e => e.stopPropagation()}>
              <div className="w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center mb-4">
                <TrashIcon className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Delete Row</h3>
              <p className="text-sm text-gray-500 mb-6">Are you sure? This action cannot be undone.</p>
              <div className="flex items-center justify-center gap-3">
                <button onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all">
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteConfirm)}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-all shadow-sm">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Tab Switcher */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 z-30">
        <div className="flex justify-around p-2">
          {tables.slice(0, 4).map(t => (
            <button key={t} onClick={() => { setSelectedTable(t); setActiveTab('browse'); }}
              className={`flex flex-col items-center gap-1 px-2 py-1.5 text-[10px] font-medium rounded-xl transition-all ${selectedTable === t && activeTab === 'browse'
                ? 'text-violet-600 dark:text-violet-400' : 'text-gray-500'}`}>
              <ServerStackIcon className="w-5 h-5" />
              <span className="truncate max-w-[60px]">{t}</span>
            </button>
          ))}
          <button onClick={() => setActiveTab('sql')}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 text-[10px] font-medium rounded-xl transition-all ${activeTab === 'sql' ? 'text-violet-600 dark:text-violet-400' : 'text-gray-500'}`}>
            <CommandLineIcon className="w-5 h-5" />
            <span>SQL</span>
          </button>
        </div>
      </div>
    </div>
  );
}
