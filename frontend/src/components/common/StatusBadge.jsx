import { getStatusColor } from '../../utils/helpers';

const StatusBadge = ({ status }) => (
  <span className={`badge capitalize ${getStatusColor(status)}`}>
    {status}
  </span>
);

export default StatusBadge;
