import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { statsAPI, campaignAPI } from '../services/api';
import CampaignCard from '../components/campaigns/CampaignCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const HeroSection = () => (
  <section className="relative bg-gradient-to-br from-primary-dark via-primary to-primary-light text-white overflow-hidden">
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl" />
    </div>
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
      <div className="max-w-3xl animate-slide-up">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
          Unite. Serve. <span className="text-accent">Transform</span> Communities
        </h1>
        <p className="text-lg md:text-xl text-green-100 mb-8 leading-relaxed">
          Sramdan Connect brings together volunteers, organizers, and donors to coordinate
          community service campaigns across Nepal with transparency and impact.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link to="/campaigns" className="bg-white text-primary font-bold py-3 px-8 rounded-lg hover:bg-green-50 transition-colors shadow-lg">
            Explore Campaigns
          </Link>
          <Link to="/register" className="border-2 border-white text-white font-bold py-3 px-8 rounded-lg hover:bg-white/10 transition-colors">
            Join the Movement
          </Link>
        </div>
      </div>
    </div>
  </section>
);

const StatsSection = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    statsAPI.getPublic().then(({ data }) => setStats(data.stats)).catch(() => {});
  }, []);

  const items = stats
    ? [
        { label: 'Total Volunteers', value: stats.totalVolunteers, icon: '👥' },
        { label: 'Total Campaigns', value: stats.totalCampaigns, icon: '📋' },
        { label: 'Total Donations', value: stats.totalDonations, icon: '💝' },
        { label: 'Participations', value: stats.totalParticipations, icon: '🤝' },
      ]
    : [];

  return (
    <section className="py-16 bg-white dark:bg-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {!stats ? (
            <LoadingSpinner />
          ) : (
            items.map((item) => (
              <div key={item.label} className="text-center p-6 rounded-xl bg-gray-50 dark:bg-gray-900 animate-fade-in">
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="text-3xl font-bold text-primary">{item.value}+</div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.label}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

const AboutSection = () => (
  <section className="py-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="section-title">About Sramdan</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
            Sramdan (श्रमदान) is a cherished Nepali tradition of voluntary community service.
            It embodies the spirit of collective action where community members come together
            to build roads, clean rivers, plant trees, and support those in need.
          </p>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            Sramdan Connect digitizes this tradition, making it easier to discover campaigns,
            coordinate volunteers, track donations, and measure community impact across Nepal.
          </p>
        </div>
        <div className="rounded-2xl overflow-hidden shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1593113598332-cd288d649329?w=600"
            alt="Community service"
            className="w-full h-80 object-cover"
          />
        </div>
      </div>
    </div>
  </section>
);

const HowItWorks = () => {
  const steps = [
    { icon: '🔍', title: 'Discover', desc: 'Browse nearby Sramdan campaigns on an interactive map' },
    { icon: '🙋', title: 'Participate', desc: 'Join as a volunteer or contribute as a donor' },
    { icon: '📊', title: 'Track Impact', desc: 'Monitor campaign progress and donation transparency' },
    { icon: '🏆', title: 'Get Recognized', desc: 'Earn badges and certificates for your service' },
  ];

  return (
    <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-title text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <div key={step.title} className="text-center animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">
                {step.icon}
              </div>
              <h3 className="font-bold text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FeaturedCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    campaignAPI.getAll({ featured: 'true', limit: 3 })
      .then(({ data }) => setCampaigns(data.campaigns))
      .catch(() => {});
  }, []);

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-10">
          <h2 className="section-title mb-0">Featured Campaigns</h2>
          <Link to="/campaigns" className="text-primary font-medium hover:underline">View All →</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {campaigns.map((c) => (
            <CampaignCard key={c._id} campaign={c} />
          ))}
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const testimonials = [
    { name: 'Ram Bahadur', role: 'Organizer', text: 'Sramdan Connect helped us mobilize 200+ volunteers for our river cleanup. The platform made coordination effortless.' },
    { name: 'Sita Devi', role: 'Volunteer', text: 'I love tracking my participation history and earning badges. It motivates me to serve more in my community.' },
    { name: 'Hari Prasad', role: 'Donor', text: 'The transparency in donations gives me confidence that my contributions are making a real difference.' },
  ];

  return (
    <section className="py-20 bg-primary/5 dark:bg-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-title text-center mb-12">What People Say</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div key={t.name} className="card">
              <p className="text-gray-600 dark:text-gray-300 italic mb-4">&ldquo;{t.text}&rdquo;</p>
              <div>
                <p className="font-bold">{t.name}</p>
                <p className="text-sm text-primary">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CTASection = () => (
  <section className="py-20">
    <div className="max-w-4xl mx-auto px-4 text-center">
      <h2 className="section-title">Ready to Make a Difference?</h2>
      <p className="text-gray-600 dark:text-gray-300 mb-8 text-lg">
        Join thousands of Nepalis contributing to community development through Sramdan.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link to="/register" className="btn-primary text-lg">Get Started Today</Link>
        <Link to="/campaigns" className="btn-secondary text-lg">Browse Campaigns</Link>
      </div>
    </div>
  </section>
);

const HomePage = () => (
  <>
    <HeroSection />
    <StatsSection />
    <AboutSection />
    <FeaturedCampaigns />
    <HowItWorks />
    <Testimonials />
    <CTASection />
  </>
);

export default HomePage;
