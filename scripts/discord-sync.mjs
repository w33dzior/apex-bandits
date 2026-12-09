// Bot [APEX]: pobiera z Twojego serwera Discord avatar, nick i status osób z data/ekipa.json
// i zapisuje je do data/discord.json, który czyta strona. Odpalany przez GitHub Actions.
import fs from 'node:fs';

const TOKEN = (process.env.DISCORD_TOKEN || '').trim();
const GUILD = (process.env.DISCORD_GUILD_ID || '').replace(/\D/g, '');
const PLIK = 'data/discord.json';

if (!TOKEN || !GUILD) {
  console.log('Brak sekretów DISCORD_TOKEN albo DISCORD_GUILD_ID – nic nie robię.');
  process.exit(0);
}

const ekipa = JSON.parse(fs.readFileSync('data/ekipa.json', 'utf8'));
const ids = [...new Set(ekipa.map(c => String(c.dcId || '').replace(/\D/g, '')).filter(x => /^\d{15,22}$/.test(x)))];
if (!ids.length) { console.log('Nikt w ekipie nie ma wpisanego ID Discorda.'); process.exit(0); }

const INTENTS = (1 << 0) | (1 << 1) | (1 << 8); // GUILDS, GUILD_MEMBERS, GUILD_PRESENCES
const BLEDY = {
  4004: 'Zły token bota. Wygeneruj nowy (Bot → Reset Token) i podmień sekret DISCORD_TOKEN.',
  4014: 'Bot nie ma włączonych uprawnień. W Developer Portal → Bot włącz „Presence Intent” i „Server Members Intent”.',
};

function avatarUrl(user, member) {
  if (member && member.avatar) return `https://cdn.discordapp.com/guilds/${GUILD}/users/${user.id}/avatars/${member.avatar}.${member.avatar.startsWith('a_') ? 'gif' : 'png'}?size=128`;
  if (user.avatar) return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith('a_') ? 'gif' : 'png'}?size=128`;
  return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`;
}
function aktywnosc(p) {
  const a = (p && p.activities || []).find(x => x.type === 0 || x.type === 1 || x.type === 2 || x.type === 3);
  if (!a) return '';
  return ({ 0: 'gra w ', 1: 'streamuje ', 2: 'słucha ', 3: 'ogląda ' })[a.type] + a.name;
}

const wynik = await new Promise((resolve, reject) => {
  const ws = new WebSocket('wss://gateway.discord.gg/?v=10&encoding=json');
  const czlonkowie = {}, statusy = {};
  let seq = null, bicie = null, zapytano = false;
  const koniec = setTimeout(() => { ws.close(); reject(new Error('Discord nie odpowiedział w 40 s. Czy bot jest na serwerze o tym ID?')); }, 40000);
  const wyslij = o => ws.send(JSON.stringify(o));
  function zapytaj() {
    if (zapytano) return; zapytano = true;
    wyslij({ op: 8, d: { guild_id: GUILD, user_ids: ids, presences: true } });
  }
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.s) seq = m.s;
    if (m.op === 10) {
      bicie = setInterval(() => wyslij({ op: 1, d: seq }), m.d.heartbeat_interval);
      wyslij({ op: 2, d: { token: TOKEN, intents: INTENTS, properties: { os: 'linux', browser: 'apex-bot', device: 'apex-bot' } } });
    } else if (m.op === 9) {
      reject(new Error('Discord odrzucił sesję. Spróbuj za chwilę.')); ws.close();
    } else if (m.t === 'READY') {
      if (!m.d.guilds.some(g => g.id === GUILD)) { reject(new Error('Bot nie jest na serwerze o ID ' + GUILD + '. Zaproś go linkiem z instrukcji.')); ws.close(); }
    } else if (m.t === 'GUILD_CREATE' && m.d.id === GUILD) {
      zapytaj();
    } else if (m.t === 'GUILD_MEMBERS_CHUNK' && m.d.guild_id === GUILD) {
      (m.d.members || []).forEach(x => { czlonkowie[x.user.id] = x; });
      (m.d.presences || []).forEach(p => { statusy[p.user.id] = p; });
      if (m.d.chunk_index === m.d.chunk_count - 1) {
        clearTimeout(koniec); clearInterval(bicie); ws.close(1000);
        resolve({ czlonkowie, statusy, brak: m.d.not_found || [] });
      }
    }
  };
  ws.onclose = ev => {
    clearInterval(bicie);
    clearTimeout(koniec);
    reject(new Error(BLEDY[ev.code] || ('Discord zamknął połączenie (kod ' + ev.code + ').')));
  };
  ws.onerror = () => {};
}).catch(e => { console.error('::error title=Bot APEX::' + e.message); process.exit(1); });

const dane = {};
for (const id of ids) {
  const m = wynik.czlonkowie[id];
  if (!m) continue;
  const p = wynik.statusy[id];
  dane[id] = {
    username: m.user.username,
    nazwa: m.nick || m.user.global_name || m.user.username,
    avatar: avatarUrl(m.user, m),
    status: (p && p.status) || 'offline',
    aktywnosc: aktywnosc(p),
  };
}
if (wynik.brak.length) console.log('Nie ma ich na serwerze:', wynik.brak.join(', '));

let stare = {};
try { stare = JSON.parse(fs.readFileSync(PLIK, 'utf8')).czlonkowie || {}; } catch {}
if (JSON.stringify(stare) === JSON.stringify(dane)) { console.log('Bez zmian.'); process.exit(0); }
fs.writeFileSync(PLIK, JSON.stringify({ zaktualizowano: new Date().toISOString(), czlonkowie: dane }, null, 2) + '\n');
console.log('Zapisano profile:', Object.values(dane).map(d => d.username + ' (' + d.status + ')').join(', '));
