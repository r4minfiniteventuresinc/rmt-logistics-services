// All website copy lives here so it is easy to edit.
// Source: "RMT Website Content – Initial Draft".
import storyMarco from '../assets/story-marco.jpg'
import storySylvia from '../assets/story-sylvia.jpg'
import storyMark from '../assets/story-mark.jpg'

export const SITE = {
  name: 'RMT Logistics Services',
  tagline: 'Angat ang Tao. Panalo ang Negosyo.',
  statement: 'People First. Business Forward.',
  mission: 'Powering Logistics. Uplifting Lives.',
  address: 'Winland 4, Tomas Morato, Quezon City',
  phone: '0968 341 8004',
  email: 'chiefofoperations@rmtlogisticsph.com',
  hours: ['Mon to Sat: 10 AM to 7 PM', 'Sun: Closed'],
  facebook: 'https://www.facebook.com/rmtlogisticsservices',
  tiktok: '@rmtlogisticservices',
}

export const SERVICES = [
  {
    slug: 'manpower-outsourcing',
    title: 'Manpower Outsourcing',
    color: 'orange',
    short:
      'We provide qualified workers to support logistics and e-commerce operations, helping businesses meet their manpower requirements while focusing on their core operations.',
    lead: 'Qualified workers, based on your operational requirements.',
    includes: [
      'Qualified workers matched to your operational requirements',
      'Support for logistics and e-commerce operations',
      'Delivery riders, drivers, helpers, sorters and backroom personnel',
      'More time for your team to focus on its core operations',
    ],
  },
  {
    slug: 'recruitment-and-deployment',
    title: 'Recruitment & Deployment',
    color: 'red',
    short:
      'We source, screen, process, onboard, and deploy workers based on client requirements and operational needs.',
    lead: 'From sourcing to deployment, handled for you.',
    includes: [
      'Sourcing of workers based on client requirements',
      'Screening and processing of applicants',
      'Onboarding before deployment',
      'Deployment matched to your operational needs',
    ],
  },
  {
    slug: 'workforce-management',
    title: 'Workforce Management',
    color: 'charcoal',
    short:
      'We support day-to-day workforce coordination, attendance monitoring, employee performance, and workforce-related concerns to help maintain operational continuity.',
    lead: 'Day-to-day support that keeps your workforce steady.',
    includes: [
      'Day-to-day workforce coordination',
      'Attendance monitoring',
      'Employee performance monitoring',
      'Support for workforce-related concerns',
      'Workforce continuity for your operations',
    ],
  },
  {
    slug: 'scalable-workforce-solutions',
    title: 'Scalable Workforce Solutions',
    color: 'orange',
    short:
      'We help businesses respond to seasonal peaks, volume surges, and changing operational requirements through coordinated manpower sourcing and deployment.',
    lead: 'Ready when your volume goes up.',
    includes: [
      'Manpower for seasonal peaks and volume surges',
      'Response to changing operational requirements',
      'Coordinated manpower sourcing and deployment',
      'A scalable workforce of 2,000+ active workers',
    ],
  },
]

export const ROLES = [
  'Delivery Riders',
  'Drivers',
  'Helpers',
  'Sorters',
  'Backroom Personnel',
  'Other Logistics Support Roles',
]

// Used by the Careers page filters and the admin job form.
export const JOB_CATEGORIES = [
  'Rider – 2 Wheels',
  'Rider – 3 Wheels',
  'Rider – 4 Wheels',
  'Walker',
  'Flexi Rider',
]

export const JOB_LOCATIONS = [
  'Metro Manila',
  'Quezon City',
  'Bulacan',
  'Cavite',
  'Laguna',
  'Rizal',
]

export const STATS = [
  { k: 'Active workforce', v: '2,000+', n: 'Riders, drivers, helpers and more' },
  { k: 'Established', v: '2023', n: 'Head office in Quezon City' },
  { k: 'Coverage', v: 'Nationwide', n: 'Operations across the Philippines' },
  { k: 'Ready for', v: 'Surge & Peak', n: 'Scalable workforce for demand spikes' },
]

export const CONNECT = [
  {
    title: 'Discover',
    color: 'orange',
    image: 'https://res.cloudinary.com/uoueul6i/image/upload/v1793163305/R4MWebDesign-image32-pGA5G.png',
    text: 'We help Filipino job seekers discover employment opportunities that match their skills and qualifications.',
  },
  {
    title: 'Connect',
    color: 'red',
    image: 'https://res.cloudinary.com/uoueul6i/image/upload/v1793163407/R4MWebDesign-image33-auql4.png',
    text: 'We connect businesses with the workforce they need to support their daily operations.',
  },
  {
    title: 'Grow',
    color: 'brown',
    image: 'https://res.cloudinary.com/uoueul6i/image/upload/v1793163514/R4MWebDesign-image34-T5r9o.png',
    text: 'We support our people and business partners as they work toward better opportunities, stronger performance, and sustainable growth.',
  },
]

export const VALUES = [
  {
    title: 'Reliable',
    color: 'orange',
    image: 'https://res.cloudinary.com/uoueul6i/image/upload/v1793786296/R4MWebDesign-image39-qg0C2.png',
    text: 'We deliver on our promises with consistency and accountability. You can count on us, every time.',
  },
  {
    title: 'Mission-Driven',
    color: 'red',
    image: 'https://res.cloudinary.com/uoueul6i/image/upload/v1793786367/R4MWebDesign-image40-ANAI4.png',
    text: 'We are committed to our purpose. We work with focus and passion to create value for our clients and opportunities for our people.',
  },
  {
    title: 'Trustworthy',
    color: 'brown',
    image: 'https://res.cloudinary.com/uoueul6i/image/upload/v1793786393/R4MWebDesign-image41-CdBD5.png',
    text: 'We act with integrity, transparency, and respect. We build trust through honest relationships and doing what is right.',
  },
]

// Kwentong RMT videos on the Home page. `driveId` is the id in the Google Drive share link
// (drive.google.com/file/d/<driveId>/view). The file must be shared as "Anyone with the link".
// `image` is the thumbnail shown on the card (src/assets/story-*.jpg).
export const RIDER_STORIES = [
  {
    name: 'Marco',
    role: 'Rider',
    hub: 'Malagasang Hub',
    image: storyMarco,
    driveId: '1WQvHCeHQqlbO9BXniXoAr0i9h3K1fekS',
    text: 'Mula sa pagkawala ng hanapbuhay, hanggang sa unti-unting pagbibigay ng mas magandang buhay at edukasyon para sa pamilya.',
  },
  {
    name: 'Sylvia',
    role: 'Rider',
    hub: 'Escoda Hub',
    image: storySylvia,
    driveId: '1fJNFKETnGziJqXSbMOOh5B3win1n3juW',
    text: 'Mula sa pagiging maybahay, tungo sa pagiging katuwang sa pag-abot ng pangarap ng pamilya.',
  },
  {
    name: 'Mark',
    role: 'Rider',
    hub: 'Rodriguez Hub',
    image: storyMark,
    driveId: '1hh7_--xja5yrw5XiVPF8PNuDOAJ4jxWn',
    text: 'Mula sa simpleng pangarap na magkaroon ng mas magandang trabaho, hanggang sa unti-unting pagbuo ng mas magandang buhay para sa pamilya.',
  },
]

export const FAQ = [
  {
    q: 'What does RMT Logistics Services do?',
    a: 'RMT is a manpower solutions provider specializing in logistics and e-commerce operations. We recruit, deploy, and manage workers for businesses that require reliable operational support.',
  },
  {
    q: 'Who can use your services?',
    a: 'Our services are designed for logistics and e-commerce businesses looking for manpower solutions, as well as individuals seeking employment opportunities in the industry.',
  },
  {
    q: 'How do I request a quote or start working with RMT?',
    a: 'You can contact us through our website, email, or mobile number. Our team will discuss your workforce requirements and coordinate the next steps.',
  },
  {
    q: 'How do I apply for a job at RMT?',
    a: 'Click the Find a Job button on our website or contact our recruitment team through our official communication channels. Our team will guide you through the application and recruitment process.',
  },
  {
    q: 'Where is RMT located, and where do you operate?',
    a: 'Our head office is located in Tomas Morato, Quezon City. We support workforce requirements across various logistics and e-commerce locations in the Philippines, subject to operational coverage and deployment availability.',
  },
  {
    q: 'How can I contact RMT?',
    a: 'Mobile: 0968 341 8004. Email: chiefofoperations@rmtlogisticsph.com. Facebook: RMT Logistics Services.',
  },
]
