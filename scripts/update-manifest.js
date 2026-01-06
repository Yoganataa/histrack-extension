import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const packagePath = path.resolve(__dirname, '../package.json');
const manifestPath = path.resolve(__dirname, '../manifest.json');

try {
  console.log('[Sync] Checking version consistency...');

  if (!fs.existsSync(packagePath)) {
    throw new Error('package.json not found');
  }
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));
  const version = pkg.version;

  if (!fs.existsSync(manifestPath)) {
    throw new Error('manifest.json not found');
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  if (manifest.version !== version) {
    console.log(
      `[Sync] Mismatch detected. Updating manifest from ${manifest.version} to ${version}...`
    );

    manifest.version = version;

    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log('[Sync] Manifest version updated successfully. ✅');
  } else {
    console.log('[Sync] Manifest version is already up to date. 👌');
  }
} catch (error) {
  console.error('[Sync] Error updating manifest:', error);
  process.exit(1);
}
