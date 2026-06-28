import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Campaign from '../models/Campaign.js';
import Participation from '../models/Participation.js';
import Donation from '../models/Donation.js';
import Notification from '../models/Notification.js';
import Certificate from '../models/Certificate.js';

dotenv.config({ path: '.env' });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Campaign.deleteMany(),
      Participation.deleteMany(),
      Donation.deleteMany(),
      Notification.deleteMany(),
      Certificate.deleteMany(),
    ]);
    console.log('Cleared existing data');

    // Create users
    const admin = await User.create({
      fullName: 'Admin User',
      email: 'admin@sramdanconnect.com',
      phone: '9800000001',
      password: 'Admin@123',
      role: 'admin',
    });

    const organizer1 = await User.create({
      fullName: 'Ram Bahadur Thapa',
      email: 'organizer@sramdanconnect.com',
      phone: '9800000002',
      password: 'Organizer@123',
      role: 'organizer',
    });

    const organizer2 = await User.create({
      fullName: 'Sita Devi Sharma',
      email: 'sita.organizer@sramdanconnect.com',
      phone: '9800000003',
      password: 'Organizer@123',
      role: 'organizer',
    });

    const volunteer1 = await User.create({
      fullName: 'Ganesh Kumar',
      email: 'volunteer@sramdanconnect.com',
      phone: '9800000004',
      password: 'Volunteer@123',
      role: 'volunteer',
      badges: ['First Volunteer'],
    });

    const volunteer2 = await User.create({
      fullName: 'Anita Rai',
      email: 'anita.volunteer@sramdanconnect.com',
      phone: '9800000005',
      password: 'Volunteer@123',
      role: 'volunteer',
    });

    const donor1 = await User.create({
      fullName: 'Hari Prasad',
      email: 'donor@sramdanconnect.com',
      phone: '9800000006',
      password: 'Donor@123',
      role: 'donor',
    });

    console.log('Users created');

    // Categories
    const categories = await Category.insertMany([
      { name: 'Cleanliness', description: 'Community cleaning and sanitation drives' },
      { name: 'Tree Plantation', description: 'Environmental conservation through tree planting' },
      { name: 'Education', description: 'Teaching and educational support programs' },
      { name: 'Health Camp', description: 'Medical camps and health awareness' },
      { name: 'Infrastructure', description: 'Road, bridge, and community infrastructure' },
      { name: 'Disaster Relief', description: 'Emergency response and relief operations' },
    ]);
    console.log('Categories created');

    // Campaigns
    const campaigns = await Campaign.insertMany([
      {
        title: 'Bagmati River Cleanup Drive',
        description:
          'Join us for a massive cleanup drive along the Bagmati River banks. We aim to restore the natural beauty of our sacred river and promote environmental awareness among local communities.',
        category: categories[0]._id,
        organizer: organizer1._id,
        address: 'Gaurighat, Pashupatinath Area',
        district: 'Kathmandu',
        province: 'Bagmati',
        latitude: 27.7103,
        longitude: 85.3486,
        location: { type: 'Point', coordinates: [85.3486, 27.7103] },
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        startTime: '07:00',
        endTime: '12:00',
        requiredVolunteers: 100,
        currentVolunteers: 2,
        requiredMaterials: [
          { name: 'Gloves', quantity: 100, unit: 'pairs' },
          { name: 'Garbage Bags', quantity: 200, unit: 'bags' },
        ],
        banner: 'https://images.unsplash.com/photo-1532996122724-e3c354a0d976?w=800',
        status: 'ongoing',
        updates: [{ message: 'Meeting point confirmed at Gaurighat main gate at 6:45 AM' }],
      },
      {
        title: 'Community Tree Plantation - Shivapuri',
        description:
          'Plant 500 native trees in the Shivapuri Nagarjun National Park buffer zone. Help combat deforestation and create a greener future for Kathmandu Valley.',
        category: categories[1]._id,
        organizer: organizer2._id,
        address: 'Shivapuri Nagarjun National Park',
        district: 'Kathmandu',
        province: 'Bagmati',
        latitude: 27.7644,
        longitude: 85.365,
        location: { type: 'Point', coordinates: [85.365, 27.7644] },
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        startTime: '08:00',
        endTime: '14:00',
        requiredVolunteers: 50,
        currentVolunteers: 0,
        requiredMaterials: [{ name: 'Saplings', quantity: 500, unit: 'units' }],
        banner: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800',
        status: 'approved',
      },
      {
        title: 'Free Health Camp - Lalitpur',
        description:
          'Free medical checkup camp for underserved communities in Lalitpur. Doctors and medical volunteers needed for general health screening, blood pressure, and diabetes tests.',
        category: categories[3]._id,
        organizer: organizer1._id,
        address: 'Patan Durbar Square Area',
        district: 'Lalitpur',
        province: 'Bagmati',
        latitude: 27.6729,
        longitude: 85.3264,
        location: { type: 'Point', coordinates: [85.3264, 27.6729] },
        date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        startTime: '09:00',
        endTime: '16:00',
        requiredVolunteers: 30,
        currentVolunteers: 0,
        requiredMaterials: [
          { name: 'First Aid Kits', quantity: 10, unit: 'kits' },
          { name: 'Medicines', quantity: 100, unit: 'units' },
        ],
        banner: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
        status: 'approved',
      },
      {
        title: 'School Renovation - Dhading',
        description:
          'Help renovate a community school in Dhading district. Painting, desk repair, and library setup needed.',
        category: categories[4]._id,
        organizer: organizer2._id,
        address: 'Nilkantha Municipality',
        district: 'Dhading',
        province: 'Bagmati',
        latitude: 27.9714,
        longitude: 84.926,
        location: { type: 'Point', coordinates: [84.926, 27.9714] },
        date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        startTime: '08:00',
        endTime: '17:00',
        requiredVolunteers: 40,
        currentVolunteers: 0,
        requiredMaterials: [
          { name: 'Paint', quantity: 50, unit: 'liters' },
          { name: 'Brushes', quantity: 30, unit: 'units' },
        ],
        banner: 'https://images.unsplash.com/photo-1497633769975-cd8fd585b1ea?w=800',
        status: 'pending',
      },
      {
        title: 'Flood Relief - Terai Region',
        description:
          'Emergency relief distribution for flood-affected families in Terai. Completed campaign from last monsoon season.',
        category: categories[5]._id,
        organizer: organizer1._id,
        address: 'Birgunj Metropolitan City',
        district: 'Parsa',
        province: 'Madhesh',
        latitude: 27.0104,
        longitude: 84.8777,
        location: { type: 'Point', coordinates: [84.8777, 27.0104] },
        date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        startTime: '07:00',
        endTime: '18:00',
        requiredVolunteers: 80,
        currentVolunteers: 1,
        requiredMaterials: [{ name: 'Food Packets', quantity: 500, unit: 'units' }],
        banner: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800',
        status: 'completed',
      },
    ]);
    console.log('Campaigns created');

    // Participations
    await Participation.insertMany([
      { user: volunteer1._id, campaign: campaigns[0]._id, status: 'joined' },
      { user: volunteer2._id, campaign: campaigns[0]._id, status: 'joined' },
      { user: volunteer1._id, campaign: campaigns[4]._id, status: 'completed', attendanceMarked: true },
    ]);
    console.log('Participations created');

    // Donations
    await Donation.insertMany([
      {
        type: 'monetary',
        donor: donor1._id,
        campaign: campaigns[0]._id,
        amount: 5000,
        message: 'Keep up the great work!',
        paymentMethod: 'manual',
        paymentStatus: 'completed',
      },
      {
        type: 'monetary',
        donor: donor1._id,
        campaign: campaigns[1]._id,
        amount: 10000,
        message: 'For tree saplings',
        paymentMethod: 'manual',
        paymentStatus: 'completed',
      },
      {
        type: 'material',
        donor: donor1._id,
        campaign: campaigns[0]._id,
        materialName: 'Garbage Bags',
        quantity: 100,
        materialDescription: 'Heavy duty biodegradable bags',
        paymentMethod: 'manual',
        paymentStatus: 'completed',
      },
    ]);
    console.log('Donations created');

    // Notifications
    await Notification.insertMany([
      {
        user: organizer1._id,
        type: 'volunteer_joined',
        title: 'New Volunteer',
        message: 'Ganesh Kumar joined "Bagmati River Cleanup Drive"',
        relatedId: campaigns[0]._id,
        relatedModel: 'Campaign',
      },
      {
        user: donor1._id,
        type: 'general',
        title: 'Welcome to Sramdan Connect',
        message: 'Thank you for joining our community platform!',
      },
    ]);
    console.log('Notifications created');

    console.log('\n========== SEED COMPLETE ==========');
    console.log('\nDemo Accounts:');
    console.log('Admin:     admin@sramdanconnect.com / Admin@123');
    console.log('Organizer: organizer@sramdanconnect.com / Organizer@123');
    console.log('Volunteer: volunteer@sramdanconnect.com / Volunteer@123');
    console.log('Donor:     donor@sramdanconnect.com / Donor@123');
    console.log('===================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
