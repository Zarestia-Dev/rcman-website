import { parse, TomlDate, type TomlTable, type TomlValue } from 'smol-toml';

import { fetchRepositoryFile } from './github';

export const defaultCrateMetadata = { version: '0.2.10', rustVersion: '1.88', license: 'MIT' };

export async function loadCrateMetadata(signal: AbortSignal): Promise<typeof defaultCrateMetadata> {
  try {
    const manifest = parse(await fetchRepositoryFile('Cargo.toml', signal));
    const crate = table(manifest['package']);
    const workspace = table(table(manifest['workspace'])?.['package']);

    return {
      version: readField(crate, workspace, 'version') ?? defaultCrateMetadata.version,
      rustVersion: readField(crate, workspace, 'rust-version') ?? defaultCrateMetadata.rustVersion,
      license: readField(crate, workspace, 'license') ?? defaultCrateMetadata.license,
    };
  } catch {
    return defaultCrateMetadata;
  }
}

function table(value: TomlValue | undefined): TomlTable | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof TomlDate)) {
    return value;
  }
  return undefined;
}

function readField(crate: TomlTable | undefined, workspace: TomlTable | undefined, key: string) {
  const field = crate?.[key];
  const value = table(field)?.['workspace'] === true ? workspace?.[key] : field;
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}
