export function mountEnergyPage(host: HTMLElement, options?: {
  assetBase?: string;
  /** Захиалгын товч: true буцаавал хуудасны өөрийн (чатаар захиалах) цонх нээгдэхгүй */
  onOrder?: (kind: 'bundle' | 'workshop', date: string) => boolean;
}): () => void;
