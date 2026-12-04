import { Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { BASE_PATH } from '../ledgerConfig';

/** Timeline / Accounts tabs at the top of the crypto ledger pages. */
const LedgerTabs = () => (
  <Nav variant="tabs" className="mb-3">
    <Nav.Item>
      <Nav.Link as={NavLink} to={BASE_PATH} end>
        Timeline
      </Nav.Link>
    </Nav.Item>
    <Nav.Item>
      <Nav.Link as={NavLink} to={`${BASE_PATH}/accounts`}>
        Accounts
      </Nav.Link>
    </Nav.Item>
  </Nav>
);

export default LedgerTabs;