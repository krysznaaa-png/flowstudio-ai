import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  PRACTICES, SIZES, INDUSTRIES, CHANNELS, FREQUENCIES, PROBLEM_IDS, practiceById, candidatesFor,
  validProfile, practiceProfile, reasonProblems, severity
} from '../FlowStudio-AI-Vercel/lib/ai-practices.mjs';
import { normalizeAnswers, makeExample } from '../FlowStudio-AI-Vercel/lib/diagnosis.mjs';

const TEAM_ONLY_WORDS = /(zesp[oó]ł|pracowni|odpraw|dyżur|działami)/i;
const BRAND = /\b(excel|trello|asana|notion|crm|erp|clickup|jira|slack|allegro|amazon|messenger|whatsapp)\b/i;

test('katalog: unikalne ID, poprawne pola, bez marek', () => {
  const ids = new Set();
  for (const p of PRACTICES) {
    assert.ok(!ids.has(p.id), p.id); ids.add(p.id);
    assert.ok(PROBLEM_IDS.includes(p.problem), p.id);
    for (const key of ['title','action','notWhen','check','source']) assert.ok(p[key]?.trim(), p.id + ' ' + key);
    assert.ok(['A','B','C'].includes(p.strength), p.id);
    assert.ok(p.sizes.length && p.sizes.every(s => SIZES.includes(s)), p.id);
    assert.ok(p.industries.length && p.industries.every(s => INDUSTRIES.includes(s)), p.id);
    assert.ok(!BRAND.test(p.title + ' ' + p.action), p.id + ' marka');
    assert.ok(p.action.length <= 330, p.id + ' za długie');
  }
  assert.ok(PRACTICES.length >= 100);
  for (const problem of PROBLEM_IDS) assert.ok(PRACTICES.filter(p => p.problem === problem).length >= 12, problem);
});

test('praktyki zespołowe nie trafiają do firm jednoosobowych', () => {
  for (const p of PRACTICES.filter(p => p.sizes.includes('solo'))) {
    assert.ok(!TEAM_ONLY_WORDS.test(p.action), p.id + ': ' + p.action);
  }
});

test('każdy możliwy wynik ankiety ma 2–4 dopasowane praktyki', () => {
  const frequencies = FREQUENCIES;
  const errors = ['lost','complaint','payment','none',null];
  const channelSets = [[], ...CHANNELS.map(c => [c]), CHANNELS];
  let combos = 0;
  for (const team of SIZES) for (const industry of INDUSTRIES) for (const id of PROBLEM_IDS)
    for (const frequency of frequencies) for (const error of errors) for (const channels of channelSets) {
      const profile = { team, industry, channels, problems: [{ id, frequency, error }] };
      const list = candidatesFor(profile.problems[0], profile);
      combos++;
      assert.ok(list.length >= 2 && list.length <= 4, JSON.stringify(profile) + ' → ' + list);
      assert.equal(new Set(list).size, list.length);
      for (const pid of list) {
        const p = practiceById(pid);
        assert.ok(p.sizes.includes(team), pid + ' nie dla ' + team);
        assert.ok(p.industries.includes(industry), pid + ' nie dla ' + industry);
      }
    }
  assert.ok(combos > 20000);
});

test('nasilenie: codziennie lub kilka razy z realną stratą = W', () => {
  assert.equal(severity({ frequency: 'several-daily', error: 'none' }), 'W');
  assert.equal(severity({ frequency: 'daily', error: 'none' }), 'W');
  assert.equal(severity({ frequency: 'less-weekly', error: 'lost' }), 'N');
  assert.equal(severity({ frequency: 'weekly-several', error: 'lost' }), 'W');
  assert.equal(severity({ frequency: 'weekly-several', error: 'none' }), 'N');
  assert.equal(severity({ frequency: 'weekly' }), 'N');
});

test('profil z przykładowej ankiety jest poprawny', () => {
  const profile = practiceProfile(normalizeAnswers(makeExample()));
  assert.ok(validProfile(profile), JSON.stringify(profile));
  assert.ok(!validProfile({ ...profile, team: 'x' }));
  assert.ok(!validProfile({ ...profile, channels: ['fax'] }));
  assert.ok(!validProfile({ ...profile, channels: ['phone'] }), 'telefon usunięty w ankiecie v3');
  assert.ok(!validProfile({ ...profile, problems: [] }));
});

test('kontrola uzasadnienia AI', () => {
  const solo = { team: 'solo', channels: ['email'] };
  const team = { team: '6-15', channels: ['excel','system'] };
  assert.deepEqual(reasonProblems('Zapytania giną Ci codziennie i trafiają do poczty.', solo), []);
  assert.ok(reasonProblems('Oszczędzisz 5 godzin tygodniowo.', solo).includes('numbers'));
  assert.ok(reasonProblems('Załóż tablicę w Trello.', solo).includes('brand'));
  assert.ok(reasonProblems('Przenieś dane do Excela.', solo).includes('excel'));
  assert.deepEqual(reasonProblems('Dane są dziś w Excelu i w systemie.', team), []);
  assert.ok(reasonProblems('Kup CRM.', solo).includes('system'));
  assert.ok(reasonProblems('Ustal to z zespołem.', solo).includes('team_word_for_solo'));
  assert.ok(reasonProblems('Zoptymalizuj procesy.', team).includes('generic'));
  assert.ok(reasonProblems('x'.repeat(241), team).includes('too_long'));
  assert.ok(reasonProblems('Już raz próbowałeś to uporządkować.', team).includes('gendered'));
  assert.ok(reasonProblems('Robisz to sama każdego dnia.', solo).includes('gendered'));
  assert.deepEqual(reasonProblems('Robisz to samodzielnie, a dane trafiają do poczty.', solo), []);
  assert.deepEqual(reasonProblems('Właściciel odpowiada na pytania.', team), []);
});

test('teksty katalogu bez form ujawniających płeć adresata', () => {
  const gendered = /(łeś|łaś|łbyś|łabyś)(?![a-ząćęłńóśźż])|prowadzisz firmę sam|pracujesz sam(?![a-ząćęłńóśźż])|zrobi sam(?![a-ząćęłńóśźż])/i;
  for (const p of PRACTICES) for (const key of ['title','action','notWhen','check'])
    assert.ok(!gendered.test(p[key]), p.id + ' ' + key + ': ' + p[key]);
});
