const repository = 'Zarestia-Dev/rcman';
export const repositoryUrl = `https://github.com/${repository}`;
export const changelogUrl = repositoryUrl + '/blob/main/CHANGELOG.md';

const contentsUrl = `https://api.github.com/repos/${repository}/contents/`;

export async function fetchRepositoryFile(
  file: 'Cargo.toml' | 'CHANGELOG.md',
  signal: AbortSignal,
): Promise<string> {
  const response = await fetch(contentsUrl + file, {
    headers: { Accept: 'application/vnd.github.raw+json' },
    signal,
  });
  if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status} for ${file}`);

  return response.text();
}
