import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Download, Play } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { deskQuery } from '@/lib/desk.queries';
import { deskNow } from '@/lib/clock';
import { SAVED_QUERIES } from '@/lib/saved-queries';
import { Panel, Empty } from './primitives';

export function QueryLibrary({ demo }: { demo: boolean }) {
  const { t } = useI18n();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const [key, setKey] = useState(SAVED_QUERIES[0]!.key);
  const q = SAVED_QUERIES.find((x) => x.key === key)!;
  const res = q.run(data as never, deskNow(demo));
  const csv = () => { const body = [res.columns.join(','), ...res.rows.map((r) => r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))].join('\r\n'); const url = URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv' })); const a = document.createElement('a'); a.href = url; a.download = `kyc-${key}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); };
  return (
    <div className="detail-grid">
      <Panel title={t('ql_title')} subtitle={t('ql_sub')}>
        <div className="net-list">{SAVED_QUERIES.map((x) => <button key={x.key} className={`ql-item ${x.key === key ? 'on' : ''}`} onClick={() => setKey(x.key)}><Play size={13} /> {t('ql_' + x.key)}</button>)}</div>
      </Panel>
      <Panel title={t('ql_' + key)} action={<button className="button secondary" onClick={csv}><Download size={14} />{t('export')}</button>}>
        <pre className="sql-block">{q.sql}</pre>
        {res.rows.length === 0 ? <Empty text={t('ql_empty')} /> : (
          <div className="table-scroll"><table className="desk-table"><thead><tr>{res.columns.map((c) => <th key={c} className="mono">{c}</th>)}</tr></thead>
            <tbody>{res.rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{String(v)}</td>)}</tr>)}</tbody></table></div>
        )}
        <p className="muted mt-4">{t('ql_note')}</p>
      </Panel>
    </div>
  );
}
