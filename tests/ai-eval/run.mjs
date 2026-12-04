import analyze from '../../FlowStudio-AI-Vercel/api/analyze.js';
import * as catalog from '../../FlowStudio-AI-Vercel/lib/ai-practices.mjs';
import { aiInput, buildReport, makeExample } from '../../FlowStudio-AI-Vercel/lib/diagnosis.mjs';

// Każdy profil reprezentuje fikcyjną firmę i korzysta z tej samej ścieżki co /api/analyze.
const cases = [
  ['solo', 'services', ['inquiries', 'schedule'], ['calendar', 'notebook']],
  ['solo', 'trade', ['invoices', 'status'], ['email', 'system']],
  ['solo', 'ecommerce', ['copying', 'visibility'], ['excel', 'memory']],
  ['2-5', 'services', ['schedule', 'roles', 'inquiries'], ['calendar', 'chat']],
  ['2-5', 'trade', ['status', 'copying'], ['excel', 'system']],
  ['2-5', 'other', ['owner', 'visibility'], ['memory', 'notebook']],
  ['6-15', 'production', ['roles', 'schedule'], ['notebook', 'system']],
  ['6-15', 'ecommerce', ['invoices', 'inquiries', 'visibility'], ['email', 'excel']],
  ['6-15', 'services', ['owner', 'status'], ['calendar', 'chat']],
  ['16-50', 'production', ['copying', 'visibility', 'status'], ['excel', 'system']],
  ['16-50', 'trade', ['inquiries', 'roles'], ['chat', 'email']],
  ['16-50', 'other', ['owner', 'invoices'], ['memory', 'system']],
  ['over-50', 'ecommerce', ['copying', 'inquiries', 'status'], ['system', 'email']],
  ['over-50', 'production', ['schedule', 'visibility'], ['notebook', 'calendar']],
  ['over-50', 'other', ['roles', 'owner', 'invoices'], ['chat', 'excel']],
];
const scales = [
  { frequency: 'several-daily', duration: '45', error: 'complaint' },
  { frequency: 'weekly-several', duration: '15', error: 'none' },
  { frequency: 'less-weekly', duration: '5', error: 'none' },
  { frequency: 'weekly-several', duration: '90', error: 'lost' },
  { frequency: 'weekly', duration: '15', error: 'payment' },
];

function inputFor([team, industry, problems, channels], index) {
  const answers = {
    ...makeExample(), team, industry, problems, channels,
    absence: ['works', 'issues', 'stops', 'unknown'][index % 4],
    history: ['works', 'returned', 'no'][index % 3],
    scales: Object.fromEntries(problems.map((id, offset) => [id, scales[(index + offset) % scales.length]])),
  };
  const report = buildReport(answers);
  return { ...aiInput(report), profile: catalog.practiceProfile(report.answers) };
}

if (!process.env.OPENAI_API_KEY) {
  console.error('Ustaw OPENAI_API_KEY w lokalnym środowisku, aby uruchomić ewaluację z OpenAI.');
  process.exitCode = 1;
} else {
  const results = [];
  for (const [index, profile] of cases.entries()) {
    const input = inputFor(profile, index);
    const { plan, reasonIssues, rejected } = await analyze.analyzePractices(input, catalog);
    results.push({
      profil: [profile[0], profile[1], profile[2].join(', ')].join(' / '),
      'wybrana praktyka': plan.findings.map(item => `${item.practiceId} (${item.origin})`).join(', ') || 'brak',
      uzasadnienie: plan.findings.filter(item => item.origin === 'ai').map(item => item.businessReason).join(' | ') || '—',
      reasonProblems: JSON.stringify(reasonIssues),
      odrzucenia: rejected,
    });
  }
  console.table(results);
}
