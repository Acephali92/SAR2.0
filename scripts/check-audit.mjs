#!/usr/bin/env node
/*
 * Prüft die Abhängigkeiten von Website und CMS auf bekannte Sicherheitslücken (guidelines.md §14.5).
 *
 * Führt `npm audit --json` im Hauptordner und in cms/ aus. Jede Advisory mit Schweregrad
 * „high“ oder „critical“ ist ein Verstoß, außer sie steht als Ausnahme in
 * scripts/regel-ausnahmen.json (ort = GHSA-ID). Braucht Netzzugriff, läuft deshalb nur in der CI
 * (Job „Audit“ in .github/workflows/ci.yml) und nicht in npm run verify.
 *
 * Usage: node scripts/check-audit.mjs
 */

import { execFileSync } from 'child_process';
import { createReporter, isMain, repoPath } from './lib/regelwerk.mjs';

const PROJEKTE = [
  { name: 'Website', dir: '.' },
  { name: 'CMS', dir: 'cms' },
];
const STUFEN = new Set(['high', 'critical']);

function audit(dir) {
  try {
    return JSON.parse(execFileSync('npm', ['audit', '--json'], { cwd: repoPath(dir), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
  } catch (error) {
    // npm audit endet mit Code 1, sobald es Funde gibt; die Ausgabe steht dann in stdout
    if (error.stdout) return JSON.parse(error.stdout);
    throw error;
  }
}

export const PRUEFUNGEN = [
  {
    regel: '§14.5',
    titel: 'Keine bekannten hohen oder kritischen Sicherheitslücken',
    run(report) {
      for (const { name, dir } of PROJEKTE) {
        const result = audit(dir);
        if (result.error) throw new Error(`npm audit in ${dir}: ${result.error.summary ?? JSON.stringify(result.error)}`);
        const gemeldet = new Set();
        for (const [paket, v] of Object.entries(result.vulnerabilities ?? {})) {
          for (const via of v.via ?? []) {
            if (typeof via !== 'object' || !STUFEN.has(via.severity)) continue;
            const id = /GHSA-[\w-]+/.exec(via.url ?? '')?.[0] ?? `npm-${via.source}`;
            if (gemeldet.has(id)) continue;
            gemeldet.add(id);
            report('§14.5', id, `${name}: ${paket} (${via.severity}) – ${via.title} – ${via.url}`);
          }
        }
      }
    },
  },
];

if (isMain(import.meta.url)) {
  const reporter = createReporter('check-audit', PRUEFUNGEN);
  reporter.run();
  reporter.finish('Keine hohen oder kritischen Sicherheitslücken ohne dokumentierte Ausnahme.');
}
