import { useParams } from 'react-router-dom';
import { CreateCampaign } from './OrganizerDashboard';

const EditCampaignPage = () => {
  const { id } = useParams();
  return <CreateCampaign editId={id} />;
};

export default EditCampaignPage;
