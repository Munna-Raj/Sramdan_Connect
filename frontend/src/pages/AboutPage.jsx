const AboutPage = () => (
  <div className="max-w-4xl mx-auto px-4 py-12">
    <h1 className="section-title text-center">About Sramdan Connect</h1>
    <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-600 dark:text-gray-300">
      <p className="text-lg leading-relaxed">
        Sramdan Connect is a digital platform inspired by Nepal&apos;s rich tradition of community volunteerism.
        The word &ldquo;Sramdan&rdquo; (श्रमदान) means voluntary labor donated for the common good — a practice
        deeply rooted in Nepali culture where communities unite to build infrastructure, clean environments,
        and support those in need.
      </p>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Our Mission</h2>
      <p>
        To connect volunteers, organizers, donors, and administrators on a transparent platform that
        makes community service campaigns discoverable, manageable, and measurable across Nepal.
      </p>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">What We Offer</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Interactive maps to discover nearby Sramdan campaigns</li>
        <li>Role-based dashboards for volunteers, organizers, donors, and admins</li>
        <li>Transparent donation tracking with downloadable receipts</li>
        <li>Volunteer certificates and badge recognition system</li>
        <li>Real-time notifications for campaign updates</li>
        <li>Analytics and reporting for community impact measurement</li>
      </ul>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Future Payment Integration</h2>
      <p>
        Our architecture is designed to support eSewa, Khalti, and Stripe payment gateways for
        seamless monetary donations in the future.
      </p>
    </div>
  </div>
);

export default AboutPage;
