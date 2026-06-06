import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function SkillPilotLeaderboard() {
  const navigate = useNavigate();

  // ── DEFAULT PROFILE PICTURE (SVG) ──
  const DEFAULT_PFP = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Ccircle cx='30' cy='30' r='30' fill='%23a9adb2' opacity='0.2'/%3E%3Ccircle cx='30' cy='20' r='8' fill='%23a9adb2'/%3E%3Cpath d='M 10 50 Q 10 35 30 35 Q 50 35 50 50' fill='%23a9adb2'/%3E%3C/svg%3E`;

  // ── TROPHY ICONS ──
  const TROPHY = {
    1: `<svg viewBox="0 0 52 64" xmlns="http://www.w3.org/2000/svg"><path d="M9 8h34v5H9z" fill="#fbde5c"/><path d="M14 6h24c2 0 3-1 3-3 0-2-1-3-3-3H14c-2 0-3 1-3 3 0 2 1 3 3 3z" stroke="#fbde5c" stroke-width="1.5" fill="none"/><path d="M16 13h20c4 0 6 2 6 5v8c0 3-2 5-6 5h-2l3 8c.5 1.5.2 3-1 3.5-1.5.5-3 .2-3.5-1l-4-9h-6l-4 9c-.5 1.5-2 1.5-3.5 1-1.5-.5-1.5-2-1-3.5l3-8h-2c-4 0-6-2-6-5v-8c0-3 2-5 6-5z" fill="#fbde5c"/><rect x="20" y="38" width="12" height="6" rx="2.5" fill="#8a4f28"/><rect x="15" y="43" width="22" height="4" rx="2" fill="#7a4020"/><path d="M26 36c-7 0-12-5.5-12-12V9h24v15c0 6.5-5 12-12 12z" fill="#fbde5c"/><path d="M14 13H9c0 5 3 8.5 5 10" stroke="#fbde5c" stroke-width="3" stroke-linecap="round"/><path d="M38 13h5c0 5-3 8.5-5 10" stroke="#fbde5c" stroke-width="3" stroke-linecap="round"/><ellipse cx="26" cy="9" rx="12" ry="3" fill="#fbf3d6"/></svg>`,
    2: `<svg viewBox="0 0 52 64" xmlns="http://www.w3.org/2000/svg"><path d="M9 8h34v5H9z" fill="#a9adb2"/><path d="M14 6h24c2 0 3-1 3-3 0-2-1-3-3-3H14c-2 0-3 1-3 3 0 2 1 3 3 3z" stroke="#a9adb2" stroke-width="1.5" fill="none"/><path d="M16 13h20c4 0 6 2 6 5v8c0 3-2 5-6 5h-2l3 8c.5 1.5.2 3-1 3.5-1.5.5-3 .2-3.5-1l-4-9h-6l-4 9c-.5 1.5-2 1.5-3.5 1-1.5-.5-1.5-2-1-3.5l3-8h-2c-4 0-6-2-6-5v-8c0-3 2-5 6-5z" fill="#a9adb2"/><rect x="20" y="38" width="12" height="6" rx="2.5" fill="#6b7280"/><rect x="15" y="43" width="22" height="4" rx="2" fill="#4b5563"/><path d="M26 36c-7 0-12-5.5-12-12V9h24v15c0 6.5-5 12-12 12z" fill="#a9adb2"/><path d="M14 13H9c0 5 3 8.5 5 10" stroke="#a9adb2" stroke-width="3" stroke-linecap="round"/><path d="M38 13h5c0 5-3 8.5-5 10" stroke="#a9adb2" stroke-width="3" stroke-linecap="round"/><ellipse cx="26" cy="9" rx="12" ry="3" fill="#d1d5db"/></svg>`,
    3: `<svg viewBox="0 0 52 64" xmlns="http://www.w3.org/2000/svg"><path d="M9 8h34v5H9z" fill="#cd7c45"/><path d="M14 6h24c2 0 3-1 3-3 0-2-1-3-3-3H14c-2 0-3 1-3 3 0 2 1 3 3 3z" stroke="#cd7c45" stroke-width="1.5" fill="none"/><path d="M16 13h20c4 0 6 2 6 5v8c0 3-2 5-6 5h-2l3 8c.5 1.5.2 3-1 3.5-1.5.5-3 .2-3.5-1l-4-9h-6l-4 9c-.5 1.5-2 1.5-3.5 1-1.5-.5-1.5-2-1-3.5l3-8h-2c-4 0-6-2-6-5v-8c0-3 2-5 6-5z" fill="#cd7c45"/><rect x="20" y="38" width="12" height="6" rx="2.5" fill="#8a4f28"/><rect x="15" y="43" width="22" height="4" rx="2" fill="#7a4020"/><path d="M26 36c-7 0-12-5.5-12-12V9h24v15c0 6.5-5 12-12 12z" fill="#cd7c45"/><path d="M14 13H9c0 5 3 8.5 5 10" stroke="#cd7c45" stroke-width="3" stroke-linecap="round"/><path d="M38 13h5c0 5-3 8.5-5 10" stroke="#cd7c45" stroke-width="3" stroke-linecap="round"/><ellipse cx="26" cy="9" rx="12" ry="3" fill="#e8a070"/></svg>`,
  };

  // ── MOCK DATA ──
  const MOCK_DOMAINS = [
    'UI/UX',
    'Cybersecurity',
    'Fullstack JavaScript',
    'AI Research',
    'Data Science',
    'DevOps',
    'Mobile Development',
  ];

  const NAMES = [
    'Aryan Sharma', 'Priya Mehta', 'Riya Patel', 'Dev Kapoor', 'Aisha Khan',
    'Rohan Verma', 'Sneha Iyer', 'Karan Nair', 'Pooja Rajput', 'Vikram Das',
    'Alex Chen', 'Jordan Smith', 'Maya Patel', 'Lucas Müller', 'Sofia Garcia',
    'Ethan Park', 'Amara Diallo', 'Noah Williams', 'Zara Ahmed', 'Liam Nguyen',
  ];

  const BADGES = ['🔥 Streak 7', '⚡ Fast Learner', '🏆 Top Solver', '💎 Consistent', '🚀 Sprinter', '🎯 Focused'];
  const BASE_XP = [4250, 3890, 3540, 3120, 2840, 2590, 2310, 2040, 1830, 1620, 1440, 1270, 1090, 920, 770, 630, 490, 360, 220, 110];

  // ── MOCK PROFILE PICTURES (Array of different default-like colors) ──
  const MOCK_PFPS = [
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Ccircle cx='30' cy='30' r='30' fill='%234f46e5'/%3E%3Ccircle cx='30' cy='20' r='8' fill='white'/%3E%3Cpath d='M 10 50 Q 10 35 30 35 Q 50 35 50 50' fill='white'/%3E%3C/svg%3E`,
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Ccircle cx='30' cy='30' r='30' fill='%2306b6d4'/%3E%3Ccircle cx='30' cy='20' r='8' fill='white'/%3E%3Cpath d='M 10 50 Q 10 35 30 35 Q 50 35 50 50' fill='white'/%3E%3C/svg%3E`,
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Ccircle cx='30' cy='30' r='30' fill='%2310b981'/%3E%3Ccircle cx='30' cy='20' r='8' fill='white'/%3E%3Cpath d='M 10 50 Q 10 35 30 35 Q 50 35 50 50' fill='white'/%3E%3C/svg%3E`,
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Ccircle cx='30' cy='30' r='30' fill='%23f59e0b'/%3E%3Ccircle cx='30' cy='20' r='8' fill='white'/%3E%3Cpath d='M 10 50 Q 10 35 30 35 Q 50 35 50 50' fill='white'/%3E%3C/svg%3E`,
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Ccircle cx='30' cy='30' r='30' fill='%23ef4444'/%3E%3Ccircle cx='30' cy='20' r='8' fill='white'/%3E%3Cpath d='M 10 50 Q 10 35 30 35 Q 50 35 50 50' fill='white'/%3E%3C/svg%3E`,
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'%3E%3Ccircle cx='30' cy='30' r='30' fill='%238b5cf6'/%3E%3Ccircle cx='30' cy='20' r='8' fill='white'/%3E%3Cpath d='M 10 50 Q 10 35 30 35 Q 50 35 50 50' fill='white'/%3E%3C/svg%3E`,
  ];

  // ── STATE ──
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [usingMock, setUsingMock] = useState(false);

  // ── HELPER FUNCTIONS ──
  const fmt = (n) => (typeof n === 'number' ? n.toLocaleString() : n);
  const avg = (arr) =>
    arr.length ? Math.round(arr.reduce((sum, val) => sum + val, 0) / arr.length) : 0;

  const getProfilePicture = (user, index) => {
    // If user has a profilePicture property, use it. Otherwise, use a mock one or default
    return user.profilePicture || MOCK_PFPS[index % MOCK_PFPS.length] || DEFAULT_PFP;
  };

  // ── MOCK DATA GENERATOR ──
  const mockUsers = (domain) => {
    const shuffle = [...NAMES].sort(() => Math.random() - 0.5);
    return shuffle
      .map((name, i) => ({
        id: `${domain}-${i}`,
        name,
        domain,
        xp: Math.max(10, BASE_XP[i] + Math.floor((Math.random() - 0.5) * 180)),
        profilePicture: MOCK_PFPS[i % MOCK_PFPS.length],
      }))
      .sort((a, b) => b.xp - a.xp);
  };

  // ── API FUNCTIONS ──
  const fetchDomains = async () => {
    try {
      const snapshot = await getDocs(collection(db, "users"));
      const uniqueDomains = new Set();
      snapshot.forEach(doc => {
        if (doc.data().domain) uniqueDomains.add(doc.data().domain);
      });
      const arr = Array.from(uniqueDomains);
      return { data: arr.length > 0 ? arr : MOCK_DOMAINS, fromMock: arr.length === 0 };
    } catch {
      return { data: MOCK_DOMAINS, fromMock: true };
    }
  };

  const fetchLeaderboard = async (domain) => {
    try {
      const q = query(collection(db, "users"), where("domain", "==", domain));
      const snapshot = await getDocs(q);
      const fetchedUsers = [];
      snapshot.forEach(doc => {
        fetchedUsers.push({ id: doc.id, ...doc.data() });
      });

      fetchedUsers.sort((a, b) => (b.xp || 0) - (a.xp || 0));

      // If Firestore has real users, show them; otherwise fall back to mock
      if (fetchedUsers.length > 0) {
        const mapped = fetchedUsers.map((user, idx) => ({
          ...user,
          profilePicture: user.profilePicture || MOCK_PFPS[idx % MOCK_PFPS.length],
        }));
        return { data: { users: mapped, selectedDomain: domain }, fromMock: false };
      }

      // No real users — show mock data so leaderboard is never empty
      return { data: { users: mockUsers(domain), selectedDomain: domain }, fromMock: true };
    } catch (err) {
      console.warn('[Leaderboard] Firestore error, using mock:', err.message);
      return { data: { users: mockUsers(domain), selectedDomain: domain }, fromMock: true };
    }
  };


  // ── SWITCH DOMAIN ──
  const switchDomain = async (domain) => {
    if (loading) return;
    setSelectedDomain(domain);
    setLoading(true);
    const { data, fromMock } = await fetchLeaderboard(domain);
    setUsers(data.users);
    setUsingMock(fromMock);
    setLoading(false);
  };

  // ── INITIALIZE DATA ──
  useEffect(() => {
    (async () => {
      const { data: domainsList, fromMock: mockD } = await fetchDomains();
      setDomains(domainsList);
      setSelectedDomain(domainsList[0]);

      const { data, fromMock } = await fetchLeaderboard(domainsList[0]);
      setUsers(data.users);
      setUsingMock(fromMock || mockD);
      setLoading(false);
    })();
  }, []);

  // ── CALCULATED VALUES ──
  const xps = users.map((u) => u.xp);
  const topXP = xps.length ? fmt(xps[0]) + ' XP' : '—';
  const avgXP = xps.length ? fmt(avg(xps)) + ' XP' : '—';
  const statusLabel = usingMock ? 'Demo data' : 'Live data';
  const topThree = users.slice(0, 3);
  const podiumOrder = [];
  if (topThree.length >= 2) podiumOrder.push({ user: topThree[1], rank: 2 });
  if (topThree.length >= 1) podiumOrder.push({ user: topThree[0], rank: 1 });
  if (topThree.length >= 3) podiumOrder.push({ user: topThree[2], rank: 3 });

  return (
    <div style={styles.app}>
      <style>{STYLES}</style>

      {/* NAVBAR */}
      <nav style={styles.navbar}>
        <div style={styles.navBrand} onClick={() => navigate('/curriculum')} className="cursor-pointer hover:opacity-80 transition-opacity">
          <div style={styles.navLogo}>SP</div>
          <div>
            <div style={styles.navTitle}>SkillPilot-AI <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded ml-1 tracking-wider uppercase">Back to Dashboard</span></div>
            <div style={styles.navSubtitle}>Community Leaderboard</div>
          </div>
        </div>
        <div style={styles.navMeta}>
          <span
            style={{
              ...styles.dot,
              ...(loading && styles.dotSpin),
              background: loading ? 'var(--accent)' : '#34d399',
            }}
          ></span>
          <span>{loading ? 'Refreshing…' : statusLabel}</span>
        </div>
      </nav>

      {/* PAGE */}
      <div style={styles.page}>
        {/* PAGE HEADER */}
        <div style={styles.pageHeader}>
          <h1 style={styles.pageHeaderH1}>Community Leaderboard</h1>
          <p style={styles.pageHeaderP}>
            Track learner progress and rankings across all skill domains, updated in real time.
          </p>
        </div>

        {/* STATS */}
        <div style={styles.statsStrip}>
          <div style={styles.statCell}>
            <div style={styles.statLabel}>Total Learners</div>
            <div style={styles.statValue}>{fmt(users.length)}</div>
          </div>
          <div style={styles.statCell}>
            <div style={styles.statLabel}>Current Domain</div>
            <div style={styles.statValue}>{selectedDomain || '—'}</div>
          </div>
          <div style={styles.statCell}>
            <div style={styles.statLabel}>Top XP</div>
            <div style={{ ...styles.statValue, ...styles.statValueXp }}>{topXP}</div>
          </div>
          <div style={styles.statCell}>
            <div style={styles.statLabel}>Avg XP</div>
            <div style={{ ...styles.statValue, ...styles.statValueXp }}>{avgXP}</div>
          </div>
        </div>

        {/* DOMAIN TABS */}
        <div style={styles.domainSection}>
          <div style={styles.domainHeader}>
            <div style={styles.domainLabel}>Domain</div>
          </div>
          <div style={styles.tabsScroll}>
            {domains.map((domain) => (
              <button
                key={domain}
                style={{
                  ...styles.tabBtn,
                  ...(domain === selectedDomain && styles.tabBtnActive),
                }}
                onClick={() => switchDomain(domain)}
              >
                {domain}
              </button>
            ))}
          </div>
        </div>

        {/* PODIUM */}
        <div style={styles.podiumSection}>
          {topThree.length > 0 ? (
            <div style={styles.podiumWrap}>
              {podiumOrder.map(({ user, rank }) => (
                <div key={user.id} style={styles[`podiumCol${rank}`]}>
                  <div style={styles.trophyArea}>
                    <div style={styles.trophyCup}>
                      <div
                        dangerouslySetInnerHTML={{
                          __html: TROPHY[rank],
                        }}
                      ></div>
                    </div>
                    {/* ── PROFILE PICTURE IN PODIUM ── */}
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      style={styles.podiumPfp}
                    />
                    <div style={styles.pName}>{user.name}</div>
                    <div style={styles.pDomain}>{user.domain}</div>
                    <div style={styles[`pXp${rank}`]}>{fmt(user.xp)} XP</div>
                  </div>
                  <div style={styles[`pedestal${rank}`]}>{rank}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* LEADERBOARD TABLE */}
        <div style={styles.lbCard}>
          <div style={styles.lbCardHeader}>
            <div>
              <div style={styles.lbCardTitle}>Leaderboard</div>
              <div style={styles.lbCardSub}>
                Sorted by XP — {users.length} learner{users.length !== 1 ? 's' : ''} in{' '}
                {selectedDomain}
              </div>
            </div>
            <div style={styles.lbStatus}>
              <span
                style={{
                  ...styles.dot,
                  ...(loading && styles.dotSpin),
                  background: loading ? 'var(--accent)' : '#34d399',
                }}
              ></span>
              <span>{loading ? 'Refreshing…' : statusLabel}</span>
            </div>
          </div>

          <div style={styles.tblHead}>
            <div>#</div>
            <div>User</div>
            <div>Domain</div>
            <div style={styles.tblHeadXp}>XP</div>
          </div>

          <div style={styles.tblBody}>
            {users.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyTitle}>No learners found</div>
                <div style={styles.emptySub}>This domain has no data yet.</div>
              </div>
            ) : (
              users.map((user, idx) => {
                const rank = idx + 1;
                return (
                  <div
                    key={user.id}
                    style={{
                      ...styles.tblRow,
                      ...(rank <= 3 && styles[`tblRow${rank}`]),
                    }}
                  >
                    <div style={styles.tblRank}>#<span style={styles[`rank${rank}`]}>{rank}</span></div>
                    {/* ── PROFILE PICTURE IN TABLE ── */}
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                      style={styles.tblPfp}
                    />
                    <div style={styles.tblName}>{user.name}</div>
                    <div style={styles.tblDomain}>{user.domain}</div>
                    <div style={styles.tblXp}>{fmt(user.xp)}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── STYLES ──
const STYLES = `
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  :root{
    --bg:var(--bg-base);--card:var(--card-primary);--card2:var(--card-secondary);--border:var(--border-primary);
    --text:var(--text-primary);--muted:var(--text-secondary);--sub:var(--text-secondary);--accent:var(--accent-primary);--xp:#fbde5c;
    --r1-bg:rgba(253,209,167,0.07);--r1-bd:rgba(251,170,94,0.22);
    --r2-bg:rgba(255,255,255,0.03);--r2-bd:rgba(169,173,178,0.14);
    --r3-bg:rgba(205,124,69,0.04);--r3-bd:rgba(205,124,69,0.14);
    --font:system-ui,sans-serif;--mono:ui-monospace,monospace;
    --radius:10px;--radius-sm:6px;
  }
  html,body{height:100%;background:var(--bg);color:var(--text);font-family:var(--font)}

  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}

  @media(max-width:700px){
    .tbl-head,.tbl-row{grid-template-columns:44px 1fr 100px}
    .tbl-head :nth-child(3),.tbl-row .tbl-domain{display:none}
    .stats-strip{display:none}
  }
`;

const styles = {
  app: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--bg)',
    color: 'var(--text)',
    fontFamily: 'var(--font)',
  },
  navbar: {
    position: 'sticky',
    top: 0,
    zIndex: 50,
    background: 'var(--card-primary)',
    borderBottom: '1px solid var(--border)',
    padding: '0 32px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
  },
  navLogo: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '700',
    color: '#0c1015',
    letterSpacing: '-.3px',
    flexShrink: 0,
  },
  navTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text)',
    letterSpacing: '-.2px',
  },
  navSubtitle: {
    fontSize: '11px',
    color: 'var(--muted)',
    marginTop: '1px',
    fontWeight: '400',
  },
  navMeta: {
    fontSize: '12px',
    color: 'var(--muted)',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#34d399',
    flexShrink: 0,
  },
  dotSpin: {
    background: 'var(--accent)',
    animation: 'pulse 1.2s ease-in-out infinite',
  },
  page: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '32px 24px 64px',
    width: '100%',
  },
  pageHeader: {
    marginBottom: '24px',
  },
  pageHeaderH1: {
    fontSize: '23px',
    fontWeight: '600',
    letterSpacing: '-.4px',
    color: 'var(--text)',
    marginBottom: '5px',
  },
  pageHeaderP: {
    fontSize: '13px',
    color: 'var(--muted)',
    lineHeight: '1.55',
    maxWidth: '480px',
  },
  statsStrip: {
    display: 'flex',
    gap: '1px',
    background: 'var(--border)',
    borderRadius: 'var(--radius)',
    overflow: 'hidden',
    marginBottom: '24px',
    border: '1px solid var(--border)',
  },
  statCell: {
    flex: 1,
    background: 'var(--card)',
    padding: '14px 20px',
  },
  statLabel: {
    fontSize: '11px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '.06em',
    fontWeight: '500',
    marginBottom: '5px',
  },
  statValue: {
    fontSize: '20px',
    fontWeight: '600',
    color: 'var(--text)',
    fontFamily: 'var(--mono)',
    letterSpacing: '-.5px',
  },
  statValueXp: {
    color: 'var(--xp)',
  },
  domainSection: {
    background: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    marginBottom: '24px',
    overflow: 'hidden',
  },
  domainHeader: {
    padding: '12px 20px 0',
    display: 'flex',
    alignItems: 'center',
  },
  domainLabel: {
    fontSize: '11px',
    fontWeight: '500',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '.06em',
  },
  tabsScroll: {
    display: 'flex',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    padding: '10px 20px',
    gap: '3px',
  },
  tabBtn: {
    padding: '7px 14px',
    fontSize: '12.5px',
    fontWeight: '500',
    color: 'var(--muted)',
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontFamily: 'var(--font)',
    transition: 'color .12s,background .12s,border-color .12s',
  },
  tabBtnActive: {
    color: 'var(--text)',
    background: 'var(--card2)',
    borderColor: 'var(--border)',
    boxShadow: 'inset 0 0 0 1px rgba(251,170,94,0.22)',
  },
  podiumSection: {
    marginBottom: '24px',
  },
  podiumWrap: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: '10px',
    padding: '28px 20px 0',
  },
  podiumCol1: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0',
  },
  podiumCol2: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0',
  },
  podiumCol3: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0',
  },
  trophyArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '8px',
  },
  trophyCup: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
  },
  podiumPfp: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    border: '2px solid var(--accent)',
    objectFit: 'cover',
  },
  pName: {
    fontSize: '12.5px',
    fontWeight: '600',
    color: 'var(--text)',
    textAlign: 'center',
    maxWidth: '110px',
    lineHeight: '1.3',
    letterSpacing: '-.1px',
  },
  pDomain: {
    fontSize: '11px',
    color: 'var(--muted)',
    textAlign: 'center',
    maxWidth: '110px',
    marginTop: '2px',
  },
  pXp1: {
    fontSize: '12px',
    fontWeight: '600',
    fontFamily: 'var(--mono)',
    marginTop: '3px',
    color: 'var(--xp)',
  },
  pXp2: {
    fontSize: '12px',
    fontWeight: '600',
    fontFamily: 'var(--mono)',
    marginTop: '3px',
    color: '#a9adb2',
  },
  pXp3: {
    fontSize: '12px',
    fontWeight: '600',
    fontFamily: 'var(--mono)',
    marginTop: '3px',
    color: '#cd7c45',
  },
  pedestal1: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px 8px 4px 4px',
    fontSize: '22px',
    fontWeight: '700',
    fontFamily: 'var(--mono)',
    width: '100px',
    height: '88px',
    background: '#221d10',
    border: '1px solid #fbde5c',
    color: '#fbde5c',
  },
  pedestal2: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px 8px 4px 4px',
    fontSize: '22px',
    fontWeight: '700',
    fontFamily: 'var(--mono)',
    width: '88px',
    height: '66px',
    background: '#1a1f27',
    border: '1px solid #8a9098',
    color: '#a9adb2',
  },
  pedestal3: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px 8px 4px 4px',
    fontSize: '22px',
    fontWeight: '700',
    fontFamily: 'var(--mono)',
    width: '88px',
    height: '52px',
    background: '#1e1610',
    border: '1px solid #a0633a',
    color: '#cd7c45',
  },
  lbCard: {
    background: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    overflow: 'hidden',
  },
  lbCardHeader: {
    padding: '16px 24px',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lbCardTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text)',
    marginBottom: '2px',
  },
  lbCardSub: {
    fontSize: '12px',
    color: 'var(--muted)',
  },
  lbStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: 'var(--muted)',
  },
  tblHead: {
    display: 'grid',
    gridTemplateColumns: '56px 48px 1fr 160px 110px',
    gap: '12px',
    padding: '10px 24px',
    fontSize: '10.5px',
    fontWeight: '500',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
    borderBottom: '1px solid var(--border)',
  },
  tblHeadXp: {
    textAlign: 'right',
  },
  tblBody: {
    padding: '8px 12px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  tblRow: {
    display: 'grid',
    gridTemplateColumns: '56px 48px 1fr 160px 110px',
    gap: '12px',
    padding: '11px 12px',
    borderRadius: 'var(--radius-sm)',
    alignItems: 'center',
    border: '1px solid transparent',
    transition: 'background .1s',
  },
  tblRow1: {
    background: 'var(--r1-bg)',
    borderColor: 'var(--r1-bd)',
  },
  tblRow2: {
    background: 'var(--r2-bg)',
    borderColor: 'var(--r2-bd)',
  },
  tblRow3: {
    background: 'var(--r3-bg)',
    borderColor: 'var(--r3-bd)',
  },
  tblRank: {
    fontSize: '13px',
    fontWeight: '500',
    color: 'var(--muted)',
    fontFamily: 'var(--mono)',
  },
  rank1: {
    color: 'var(--accent)',
  },
  rank2: {
    color: 'var(--sub)',
  },
  rank3: {
    color: '#cd7c45',
  },
  tblPfp: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: '1px solid var(--border)',
    objectFit: 'cover',
  },
  tblName: {
    fontSize: '13px',
    color: 'var(--text)',
    fontWeight: '500',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  tblDomain: {
    fontSize: '12.5px',
    color: 'var(--sub)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  tblXp: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--xp)',
    textAlign: 'right',
    fontFamily: 'var(--mono)',
    letterSpacing: '-.3px',
  },
  emptyState: {
    padding: '48px 24px',
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: '14px',
    fontWeight: '500',
    color: 'var(--muted)',
    marginBottom: '4px',
  },
  emptySub: {
    fontSize: '12px',
    color: 'var(--muted)',
    opacity: '.7',
  },
};
