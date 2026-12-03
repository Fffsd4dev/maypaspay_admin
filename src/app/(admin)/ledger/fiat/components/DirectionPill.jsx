/** "Credit" (green) or "Debit" (red) pill. */
const DirectionPill = ({ direction }) => (
  <span className={`status-pill status-pill-${direction === 'credit' ? 'success' : 'danger'}`}>
    {direction === 'credit' ? 'Credit' : 'Debit'}
  </span>
);

export default DirectionPill;