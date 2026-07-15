const fs = require('fs');
const path = require('path');
const vm = require('vm');

const master = path.resolve(__dirname, '../../spor-okulu-sezon-paneli/data');
const output = process.env.DEV_ADIM_OUTPUT || path.resolve(__dirname, '../data');
fs.mkdirSync(output, { recursive: true });
const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);

for (let index = 0; index <= 33; index += 1) {
  const source = fs.readFileSync(path.join(master, `group-season-${index}.js`), 'utf8');
  vm.runInContext(source, sandbox, { filename: `group-season-${index}.js` });
}

const sourceData = sandbox.SPOR_OKULU_GROUP_SEASON;
const isDevAdim = (name) => /^Dev Ad.m(?:\s|$)/iu.test(String(name || ''));
const colors = ['#0e8c60', '#e47745', '#3181bb', '#7857cf', '#b44d79'];
const categoryNames = { GK: 'Genç Kız', KK: 'Küçük Kız', MdK: 'Midi Kız', MnK: 'Mini Kız', YK: 'Yıldız Kız' };
const phaseNames = { LE: 'Lig Etabı', KL: 'Klasman', FI: 'Final', YF: 'Yarı Final', EL: 'Eleme' };
const slug = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const teamKey = (name, groupKey) => `${name}|${groupKey}`;
const teams = new Map();
const matches = new Map();
const filteredGroups = [];

for (const group of sourceData.groups || []) {
  const participants = new Set();
  for (const row of group.standings || []) if (isDevAdim(row.team)) participants.add(row.team);
  for (const fixture of group.fixtures || []) {
    if (isDevAdim(fixture.home)) participants.add(fixture.home);
    if (isDevAdim(fixture.away)) participants.add(fixture.away);
  }
  if (!participants.size) continue;

  const parts = String(group.groupKey || '').split('|');
  const category = categoryNames[parts[1]] || parts[1] || 'Takım';
  const phase = phaseNames[parts[2]] || parts[2] || '';
  const groupLabel = parts[3] && parts[3] !== '-' ? `Grup ${parts[3]}` : '';
  const teamIds = [];
  for (const name of participants) {
    const key = teamKey(name, group.groupKey);
    if (!teams.has(key)) {
      const id = `dev-adim-${slug(name)}-${slug(group.groupKey)}`;
      const index = teams.size;
      teams.set(key, {
        id,
        name: `${category} • ${name}`,
        category: [parts[0], category, phase, groupLabel].filter(Boolean).join(' · '),
        groupKey: group.groupKey,
        coach: '',
        logo: '',
        color: colors[index % colors.length],
        athleteCount: 0,
        source: 'master-readonly'
      });
    }
    teamIds.push(teams.get(key).id);
  }

  const groupFixtures = (group.fixtures || []).filter((fixture) => isDevAdim(fixture.home) || isDevAdim(fixture.away));
  for (const fixture of groupFixtures) {
    const participant = isDevAdim(fixture.home) ? fixture.home : fixture.away;
    const team = teams.get(teamKey(participant, group.groupKey));
    const matchKey = [group.groupKey, fixture.date, fixture.time, fixture.home, fixture.away].join('|');
    if (!matches.has(matchKey)) {
      const [day, month, year] = String(fixture.date || '').split('.');
      matches.set(matchKey, {
        id: `dev-adim-mac-${slug(matchKey)}`,
        teamId: team ? team.id : '',
        date: year && month && day ? `${year}-${month}-${day}T${fixture.time || '00:00'}:00` : '',
        home: fixture.home,
        away: fixture.away,
        venue: fixture.venue || '',
        status: fixture.completed ? 'completed' : 'scheduled',
        score: fixture.completed ? `${fixture.homeScore} - ${fixture.awayScore}` : '',
        setScores: fixture.sets || '',
        groupKey: group.groupKey,
        leagueCode: parts[0] || '',
        categoryCode: parts[1] || '',
        phaseCode: parts[2] || '',
        groupCode: parts[3] || '',
        clubVariant: participant,
        sourceSheet: 'Master grup sezon verisi (salt okunur)'
      });
    }
  }

  filteredGroups.push({ ...group, trackedTeam: [...participants][0], teamIds, fixtures: groupFixtures });
}

const snapshot = {
  generatedAt: new Date().toISOString(),
  sourceId: 'master-group-season-readonly',
  clubFilter: 'Dev Adım',
  teams: [...teams.values()],
  athletes: [],
  matches: [...matches.values()].sort((a, b) => a.date.localeCompare(b.date)),
  attendance: [], coaches: [], leagues: []
};
const filtered = { season: sourceData.season, sourceUrl: sourceData.sourceUrl, groups: filteredGroups };

const ascii = (value) => value.replace(/[^\x00-\x7F]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
fs.writeFileSync(path.join(output, 'google-sheets-snapshot.js'), ascii(`window.SPOR_OKULU_SNAPSHOT = ${JSON.stringify(snapshot, null, 2)};\n`), 'utf8');
const groupJson = ascii(JSON.stringify(filtered));
const chunks = groupJson.match(/[\s\S]{1,18000}/g) || [];
for (let index = 0; index <= 33; index += 1) {
  const prefix = index === 0 ? 'window.__SPOR_GROUP_CHUNKS=[];' : '';
  const push = chunks[index] ? `window.__SPOR_GROUP_CHUNKS.push(${JSON.stringify(chunks[index])});` : '';
  const finish = index === chunks.length - 1 ? 'window.SPOR_OKULU_GROUP_SEASON=JSON.parse(window.__SPOR_GROUP_CHUNKS.join(""));delete window.__SPOR_GROUP_CHUNKS;' : '';
  fs.writeFileSync(path.join(output, `group-season-${index}.js`), `${prefix}${push}${finish}\n`, 'utf8');
}
console.log(JSON.stringify({ teams: snapshot.teams.length, matches: snapshot.matches.length, groups: filtered.groups.length }, null, 2));
