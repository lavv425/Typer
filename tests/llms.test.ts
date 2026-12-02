import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Guards the files written for AI assistants.
 *
 * They are only useful if they are true and reachable: `llms-full.txt` must
 * match the guides it repeats, and every file `llms.txt` links to must exist
 * and be published, because an assistant reads them from `node_modules`.
 * The rules themselves are executed in docs-examples.test.ts.
 */
const root = join(__dirname, '..');
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { files: string[] };
const llms = readFileSync(join(root, 'llms.txt'), 'utf8');

const linkedFiles = [...llms.matchAll(/\]\(([^)#]+)\)/g)].map((m) => m[1]);

/** npm publishes these whatever `files` says. */
const ALWAYS_PUBLISHED = ['README.md', 'LICENSE', 'package.json'];

const isPublished = (path: string): boolean =>
    ALWAYS_PUBLISHED.includes(path)
    || manifest.files.some((entry) => path === entry || path.startsWith(`${entry}/`));

describe('llms.txt', () => {
    it('links at least the README and every guide', () => {
        expect(linkedFiles).toContain('README.md');
        expect(linkedFiles.filter((p) => p.startsWith('guides/'))).toHaveLength(10);
    });

    it.each(linkedFiles)('links %s, which exists and is published', (path) => {
        expect(existsSync(join(root, path))).toBe(true);
        expect(isPublished(path)).toBe(true);
    });

    it('is published alongside llms-full.txt', () => {
        expect(isPublished('llms.txt')).toBe(true);
        expect(isPublished('llms-full.txt')).toBe(true);
    });
});

describe('llms-full.txt', () => {
    it('matches its sources', () => {
        // Throws, failing the test, when the committed file is stale.
        execFileSync(process.execPath, [join(root, 'scripts', 'build-llms.mjs'), '--check'], { stdio: 'pipe' });
    });

    it('carries the 5.0 migration notes and none of the older ones', () => {
        const full = readFileSync(join(root, 'llms-full.txt'), 'utf8');
        expect(full).toContain('# Migration Guide: v4.x → v5.0');
        expect(full).not.toContain('# Migration Guide: v3.x → v4.0');
    });
});
