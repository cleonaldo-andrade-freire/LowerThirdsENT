// Publica public/ajuda, como está no último commit, no branch gh-pages (GitHub Pages). Não muda o branch atual nem os arquivos.
// Uso: node publicar.mjs
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const cwd = fileURLToPath(new URL('../../', import.meta.url));
const git = (...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
if (git('status', '--porcelain', '--', 'public/ajuda')) throw new Error('faça o commit de public/ajuda antes de publicar');
const arvore = git('rev-parse', 'HEAD:public/ajuda');
const remoto = git('ls-remote', 'origin', 'refs/heads/gh-pages').split(/\s/)[0];
if (remoto) git('fetch', 'origin', 'gh-pages');
if (remoto && git('rev-parse', `${remoto}^{tree}`) === arvore) { console.log('a página já está em dia'); process.exit(0); }
const commit = git('commit-tree', arvore, ...(remoto ? ['-p', remoto] : []), '-m', `Publica a ajuda (${git('rev-parse', '--short', 'HEAD')})`);
git('push', 'origin', `${commit}:refs/heads/gh-pages`);
console.log('enviado: https://cleonaldo-andrade-freire.github.io/LowerThirdsENT/');
