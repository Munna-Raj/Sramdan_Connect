import { Link } from 'react-router-dom';
import { formatDate, getStatusColor } from '../../utils/helpers';

const CampaignCard = ({ campaign }) => (
  <Link
    to={`/campaigns/${campaign._id}`}
    className="card group overflow-hidden p-0 animate-fade-in hover:-translate-y-1 transition-transform"
  >
    <div className="relative h-48 overflow-hidden">
      <img
        src={campaign.banner || 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=600'}
        alt={campaign.title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
      <span className={`absolute top-3 right-3 badge capitalize ${getStatusColor(campaign.status)}`}>
        {campaign.status}
      </span>
    </div>
    <div className="p-5">
      <span className="text-xs text-primary font-medium">{campaign.category?.name}</span>
      <h3 className="text-lg font-bold mt-1 mb-2 line-clamp-2 group-hover:text-primary transition-colors">
        {campaign.title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
        {campaign.district}, {campaign.province}
      </p>
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600 dark:text-gray-300">{formatDate(campaign.date)}</span>
        <span className="text-primary font-medium">
          {campaign.currentVolunteers}/{campaign.requiredVolunteers} volunteers
        </span>
      </div>
    </div>
  </Link>
);

export default CampaignCard;
