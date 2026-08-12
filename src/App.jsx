import React, { useState, useEffect, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';

const COLORS = {
  bg: '#0B1220',
  panel: '#121B2E',
  panelAlt: '#0E1526',
  border: '#223151',
  borderSoft: '#1B2740',
  text: '#E7ECF3',
  textDim: '#8695B3',
  waste: '#E8935B',
  unknown: '#7C8FB3',
  valuable: '#45C7A6',
  gold: '#F2C14E',
};

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const SANS = '-apple-system, "Segoe UI", Roboto, sans-serif';

const PATTERNS = [
  { id: 'ok', pattern: 'OK', example: 'OK', source: 'Third-party library — health check', category: 'waste', events: 20000000 },
  { id: 'stats', pattern: 'Stats: \\d+.\\d+.\\d+.\\d+ | requests: \\d+ | latency: \\d+ms | errors: \\d+', example: 'Stats: 10.0.4.12 | requests: 812 | latency: 118ms | errors: 1', source: 'Third-party library — unstructured stats', category: 'waste', events: 8000000 },
  { id: 'debug', pattern: '[DEBUG] Entering method \\w+', example: '[DEBUG] Entering method calculateShipping', source: 'Library — debug trace left in prod', category: 'waste', events: 5000000 },
  { id: 'heartbeat', pattern: 'heartbeat ping ok', example: 'heartbeat ping ok', source: 'Third-party vendor integration', category: 'waste', events: 3000000 },
  { id: 'cache', pattern: 'Cache miss for key \\w+:\\d+:\\w+', example: 'Cache miss for key user:9931:profile', source: 'Application code', category: 'unknown', events: 10000000 },
  { id: 'reqdone', pattern: 'Request completed in \\d+ms', example: 'Request completed in 84ms', source: 'Application code', category: 'unknown', events: 6000000 },
  { id: 'login', pattern: 'User \\d+ logged in from \\d+.\\d+.\\d+.\\d+', example: 'User 88213 logged in from 10.2.0.44', source: 'Application code', category: 'valuable', events: 4500000 },
  { id: 'payment', pattern: 'Payment \\w+ processed for order \\w+', example: 'Payment pay_4F92 processed for order ord_1123', source: 'Application code', category: 'valuable', events: 2000000 },
  { id: 'slowquery', pattern: 'Slow query detected: \\d+ms', example: 'Slow query detected: 512ms', source: 'Application code', category: 'valuable', events: 1200000 },
  { id: 'npe', pattern: 'NullPointerException at \\S+', example: 'NullPointerException at com.app.Billing', source: 'Application code', category: 'valuable', events: 300000 },
];

const PRICE_PER_MILLION = 50; // demo per-event pricing: $50 per 1M log events

const CATEGORY_META = {
  waste: { label: 'Waste', color: COLORS.waste },
  unknown: { label: 'Unknown', color: COLORS.unknown },
  valuable: { label: 'Valuable', color: COLORS.valuable },
};

const fmtNum = (n) => n.toLocaleString('en-US');
const fmtMoney = (n) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });

function Badge({ category }) {
  const meta = CATEGORY_META[category];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        padding: '3px 8px',
        borderRadius: 999,
        color: meta.color,
        border: `1px solid ${meta.color}55`,
        background: `${meta.color}1A`,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: meta.color }} />
      {meta.label}
    </span>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div
      style={{
        background: COLORS.panel,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 10,
        padding: '16px 18px',
        flex: '1 1 200px',
        minWidth: 180,
      }}
    >
      <div style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: COLORS.textDim, fontWeight: 700, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: accent || COLORS.text, letterSpacing: -0.5, fontFamily: MONO }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 12, color: COLORS.textDim, marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

export default function LogPatternAnalyzer() {
  const [running, setRunning] = useState(false);
  const [complete, setComplete] = useState(false);
  const [streamLine, setStreamLine] = useState('');
  const [cursorTick, setCursorTick] = useState(0);
  const [removed, setRemoved] = useState(
    () => new Set(PATTERNS.filter((p) => p.category === 'waste').map((p) => p.id))
  );
  const intervalRef = useRef(null);
  const cursorRef = useRef(null);

  const sampleLines = PATTERNS.map((p) => p.example);

  useEffect(() => {
    cursorRef.current = setInterval(() => setCursorTick((t) => t + 1), 500);
    return () => clearInterval(cursorRef.current);
  }, []);

  useEffect(() => {
    if (running) {
      let i = 0;
      intervalRef.current = setInterval(() => {
        setStreamLine(sampleLines[i % sampleLines.length]);
        i += 1;
        if (i > 22) {
          clearInterval(intervalRef.current);
          setRunning(false);
          setComplete(true);
        }
      }, 120);
    }
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const totalEvents = PATTERNS.reduce((s, p) => s + p.events, 0);
  const totalCost = (totalEvents / 1000000) * PRICE_PER_MILLION;
  const removedEvents = PATTERNS.filter((p) => removed.has(p.id)).reduce((s, p) => s + p.events, 0);
  const projectedEvents = totalEvents - removedEvents;
  const projectedCost = (projectedEvents / 1000000) * PRICE_PER_MILLION;
  const savingsPct = totalCost > 0 ? Math.round((1 - projectedCost / totalCost) * 100) : 0;
  const annualSavings = (totalCost - projectedCost) * 12;

  const sorted = [...PATTERNS].sort((a, b) => b.events - a.events);
  const chartData = sorted.map((p) => ({
    name: p.id,
    label: p.pattern.length > 26 ? p.pattern.slice(0, 24) + '…' : p.pattern,
    events: p.events,
    category: p.category,
  }));

  function toggle(id) {
    setRemoved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function runAnalysis() {
    setComplete(false);
    setRunning(true);
  }

  return (
    <div style={{ background: COLORS.bg, color: COLORS.text, minHeight: '100%', fontFamily: SANS }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '28px 18px 56px' }}>
        {/* Terminal chrome header */}
        <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: 'hidden', marginBottom: 24 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderBottom: `1px solid ${COLORS.border}`,
              background: COLORS.panelAlt,
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS.waste }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS.gold }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS.valuable }} />
            <span style={{ marginLeft: 10, fontFamily: MONO, fontSize: 12, color: COLORS.textDim }}>
              log-pattern-analyzer — sample dataset
            </span>
          </div>
          <div style={{ padding: '26px 22px 22px' }}>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: COLORS.textDim, fontWeight: 700, marginBottom: 10 }}>
              Observability Cost POC
            </div>
            <h1 style={{ color: COLORS.textDim, fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: '0 0 10px', lineHeight: 1.15 }}>
              Find the noise hiding in your log bill
            </h1>
            <p style={{ color: COLORS.textDim, fontSize: 14.5, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
              Raw log lines are normalized into patterns, sorted by volume, and triaged as waste, unknown, or valuable —
              the same method that turned an unreadable bill into a 60% cost reduction in one real audit. Illustrative
              sample dataset below.
            </p>
          </div>
        </div>

        {/* Signal feed + run control */}
        <div
          style={{
            background: COLORS.panelAlt,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 10,
            padding: '16px 18px',
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ fontFamily: MONO, fontSize: 13, color: running ? COLORS.text : COLORS.textDim, minHeight: 20, flex: '1 1 300px' }}>
              {running ? (
                <>
                  <span style={{ color: COLORS.gold }}>»</span> {streamLine}
                  <span style={{ opacity: cursorTick % 2 === 0 ? 1 : 0 }}>▌</span>
                </>
              ) : complete ? (
                <span style={{ color: COLORS.valuable }}>✓ Streamed 60,000,000 events/mo → grouped into {PATTERNS.length} patterns</span>
              ) : (
                <span>Idle — press run to stream the sample log feed and classify patterns</span>
              )}
            </div>
            <button
              onClick={runAnalysis}
              disabled={running}
              style={{
                fontFamily: MONO,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                color: running ? COLORS.textDim : '#0B1220',
                background: running ? 'transparent' : COLORS.gold,
                border: `1px solid ${running ? COLORS.border : COLORS.gold}`,
                borderRadius: 6,
                padding: '9px 16px',
                cursor: running ? 'default' : 'pointer',
              }}
            >
              {running ? 'Analyzing…' : complete ? 'Re-run analysis' : 'Run analysis'}
            </button>
          </div>
        </div>

        {/* Results */}
        {complete && (
          <>
            {/* Stat cards */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
              <StatCard label="Current monthly cost" value={fmtMoney(totalCost)} sub={`${fmtNum(totalEvents)} events / mo`} />
              <StatCard
                label="Projected monthly cost"
                value={fmtMoney(projectedCost)}
                sub={`${fmtNum(projectedEvents)} events / mo`}
                accent={COLORS.valuable}
              />
              <StatCard label="Cost reduction" value={`${savingsPct}%`} sub="based on flagged patterns" accent={COLORS.gold} />
              <StatCard label="Projected annual savings" value={fmtMoney(annualSavings)} accent={COLORS.valuable} />
            </div>

            {/* Chart */}
            <div
              style={{
                background: COLORS.panel,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 10,
                padding: '18px 18px 8px',
                marginBottom: 24,
              }}
            >
              <div style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: COLORS.textDim, fontWeight: 700, marginBottom: 10 }}>
                Volume by pattern
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                  <XAxis type="number" tick={{ fill: COLORS.textDim, fontSize: 11 }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={220}
                    tick={{ fill: COLORS.textDim, fontSize: 11, fontFamily: MONO }}
                    axisLine={{ stroke: COLORS.border }}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ background: COLORS.panelAlt, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: COLORS.text, fontFamily: MONO }}
                    itemStyle={{ color: COLORS.textDim }}
                    formatter={(v) => [fmtNum(v) + ' events/mo', 'Volume']}
                  />
                  <Bar dataKey="events" radius={[0, 4, 4, 0]}>
                    {chartData.map((d) => (
                      <Cell key={d.name} fill={CATEGORY_META[d.category].color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: 16, padding: '6px 4px 14px', flexWrap: 'wrap' }}>
                {Object.entries(CATEGORY_META).map(([k, m]) => (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: COLORS.textDim }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: m.color }} />
                    {m.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Pattern table */}
            <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: 'hidden', marginBottom: 8 }}>
              <div style={{ padding: '14px 18px', borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: COLORS.textDim, fontWeight: 700 }}>
                  Pattern triage — flag patterns to remove
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: COLORS.textDim, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <th style={{ padding: '10px 18px', fontWeight: 700 }}>Remove</th>
                      <th style={{ padding: '10px 12px', fontWeight: 700 }}>Pattern</th>
                      <th style={{ padding: '10px 12px', fontWeight: 700 }}>Source</th>
                      <th style={{ padding: '10px 12px', fontWeight: 700 }}>Category</th>
                      <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>Events / mo</th>
                      <th style={{ padding: '10px 18px', fontWeight: 700, textAlign: 'right' }}>Cost / mo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((p, idx) => {
                      const cost = (p.events / 1000000) * PRICE_PER_MILLION;
                      const isRemoved = removed.has(p.id);
                      return (
                        <tr
                          key={p.id}
                          style={{
                            borderTop: `1px solid ${COLORS.borderSoft}`,
                            background: idx % 2 === 0 ? 'transparent' : COLORS.panelAlt,
                            opacity: isRemoved ? 0.55 : 1,
                          }}
                        >
                          <td style={{ padding: '10px 18px' }}>
                            <input
                              type="checkbox"
                              checked={isRemoved}
                              onChange={() => toggle(p.id)}
                              style={{ width: 15, height: 15, accentColor: COLORS.waste, cursor: 'pointer' }}
                            />
                          </td>
                          <td style={{ padding: '10px 12px', fontFamily: MONO, fontSize: 12, color: COLORS.text, maxWidth: 260 }}>
                            {p.pattern}
                            <div style={{ color: COLORS.textDim, fontSize: 11, marginTop: 3 }}>{p.example}</div>
                          </td>
                          <td style={{ padding: '10px 12px', color: COLORS.textDim, fontSize: 12.5 }}>{p.source}</td>
                          <td style={{ padding: '10px 12px' }}>
                            <Badge category={p.category} />
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: MONO, fontSize: 12.5 }}>{fmtNum(p.events)}</td>
                          <td style={{ padding: '10px 18px', textAlign: 'right', fontFamily: MONO, fontSize: 12.5, fontWeight: 700 }}>
                            {fmtMoney(cost)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{ fontSize: 11.5, color: COLORS.textDim, padding: '4px 4px 0' }}>
              Pricing model: demo per-event rate of $50 per 1M events. Adjust to match your vendor's actual billing model.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
