import fs from 'fs';
import path from 'path';
import { Octokit } from '@octokit/rest';

const token = process.env.GITHUB_TOKEN || process.argv[2];
const owner = process.env.GITHUB_OWNER || process.argv[3];
const repo = process.env.GITHUB_REPO || process.argv[4];

if (!token || !owner || !repo) {
  console.log('\n❌ Uso: node scripts/githubPush.js <GITHUB_TOKEN> <GITHUB_OWNER> <GITHUB_REPO>');
  process.exit(1);
}

const octokit = new Octokit({ auth: token });
const rootDir = process.cwd();

const IGNORED_PATHS = [
  'node_modules',
  'dist',
  'dist-ssr',
  '.git',
  '.env',
  '.env.local',
  '.env.production'
];

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    if (IGNORED_PATHS.includes(file)) return;
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

async function pushToGitHub() {
  console.log(`🚀 Iniciando envio do projeto para ${owner}/${repo}...`);

  try {
    // 1. Check or create repository
    try {
      await octokit.rest.repos.get({ owner, repo });
      console.log(`✓ Repositório ${owner}/${repo} localizado.`);
    } catch (e) {
      if (e.status === 404) {
        console.log(`📦 Repositório ${owner}/${repo} não encontrado. Criando repositório...`);
        await octokit.rest.repos.createForAuthenticatedUser({
          name: repo,
          description: 'Sistema RDV-MTF de Prestação de Contas Corporativas com Supabase e PDF',
          private: false
        });
        console.log(`✓ Repositório ${owner}/${repo} criado com sucesso!`);
      } else {
        throw e;
      }
    }

    // 2. Ensure repository has initial commit if empty
    let parentCommitSha = null;
    let baseTreeSha = null;

    try {
      const refData = await octokit.rest.git.getRef({
        owner,
        repo,
        ref: 'heads/main'
      });
      parentCommitSha = refData.data.object.sha;

      const commitData = await octokit.rest.git.getCommit({
        owner,
        repo,
        commit_sha: parentCommitSha
      });
      baseTreeSha = commitData.data.tree.sha;
    } catch (err) {
      console.log(`ℹ️ Repositório vazio. Inicializando primeiro arquivo via Contents API...`);
      const readmeContent = Buffer.from('# RDV - MTF | Prestação de Contas Corporativas\n\nSistema de prestação de contas corporativas integrado ao Supabase e gerador de relatórios PDF.\n').toString('base64');
      
      const initRes = await octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: 'README.md',
        message: 'Initial commit',
        content: readmeContent,
        branch: 'main'
      });

      parentCommitSha = initRes.data.commit.sha;
      const commitData = await octokit.rest.git.getCommit({
        owner,
        repo,
        commit_sha: parentCommitSha
      });
      baseTreeSha = commitData.data.tree.sha;
      console.log(`✓ Repositório inicializado com sucesso.`);
    }

    // 3. Upload all files using git data API
    const filePaths = getAllFiles(rootDir);
    console.log(`📁 Enviando ${filePaths.length} arquivos...`);

    const treeItems = [];

    for (const filePath of filePaths) {
      const relativePath = path.relative(rootDir, filePath).replace(/\\/g, '/');
      const content = fs.readFileSync(filePath);

      const blob = await octokit.rest.git.createBlob({
        owner,
        repo,
        content: content.toString('base64'),
        encoding: 'base64'
      });

      treeItems.push({
        path: relativePath,
        mode: '100644',
        type: 'blob',
        sha: blob.data.sha
      });
    }

    // 4. Create Tree
    const tree = await octokit.rest.git.createTree({
      owner,
      repo,
      tree: treeItems,
      base_tree: baseTreeSha
    });

    // 5. Create Commit
    const commit = await octokit.rest.git.createCommit({
      owner,
      repo,
      message: 'feat: Sistema RDV-MTF de Prestação de Contas Corporativas com Supabase e Relatório PDF',
      tree: tree.data.sha,
      parents: [parentCommitSha]
    });

    // 6. Update Reference
    await octokit.rest.git.updateRef({
      owner,
      repo,
      ref: 'heads/main',
      sha: commit.data.sha,
      force: true
    });

    console.log(`\n🎉 PROJETO PUBLICADO COM SUCESSO NO GITHUB!`);
    console.log(`🔗 URL: https://github.com/${owner}/${repo}\n`);
  } catch (err) {
    console.error('❌ Erro durante o envio para o GitHub:', err.message);
    process.exit(1);
  }
}

pushToGitHub();
