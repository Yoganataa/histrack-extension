export const isNewerVersion = (localVersion: string, remoteVersion: string): boolean => {
  const cleanRemote = remoteVersion.replace(/^v/, '');

  const v1 = localVersion.split('.').map(Number);
  const v2 = cleanRemote.split('.').map(Number);

  const length = Math.max(v1.length, v2.length);

  for (let i = 0; i < length; i++) {
    const num1 = v1[i] || 0;
    const num2 = v2[i] || 0;

    if (num2 > num1) return true;
    if (num2 < num1) return false;
  }

  return false;
};
