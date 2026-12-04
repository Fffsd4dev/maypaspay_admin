import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { explorerUrl } from '../ledgerFormat';

/** Shortens a transaction hash ("0xabc1…9f2e") and links it to the block explorer when the network is known. */
const TxHash = ({ hash, network, full = false }) => {
  if (!hash) return <span className="text-muted">—</span>;

  const text = full || hash.length <= 14 ? hash : `${hash.slice(0, 6)}…${hash.slice(-4)}`;
  const url = explorerUrl(network, hash);

  return url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className="font-monospace fs-13 text-break" title={hash} onClick={(e) => e.stopPropagation()}>
      {text} <IconifyIcon icon="tabler:external-link" />
    </a>
  ) : (
    <span className="font-monospace fs-13 text-break" title={hash}>
      {text}
    </span>
  );
};

export default TxHash;