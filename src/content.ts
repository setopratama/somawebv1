// All landing page copy lives here: edit the text without touching the components.
export const WHATSAPP = 'https://wa.me/6282133440727'

export const nav = [
  { label: 'Service', href: '#service' },
  { label: 'About Us', href: '#about' },
  { label: 'Case Study', href: '#case-study' },
]

export const hero = {
  title: 'We build digital products that accelerate your growth',
  subtitle: 'Supporting your business with innovative design, smart development, and scalable technology.',
  stat: { value: '230+', label: 'some big companies that we work with, and trust us very much' },
  tagline: 'Drive more traffic and product sales',
}

export const about = {
  eyebrow: 'About Us',
  title: 'Innovating Tech Solutions for a Smarter Future',
  body: 'We’re a forward-thinking tech startup delivering impactful digital solutions. With strong expertise in product development, UI/UX, and engineering, Somatech is committed to helping businesses adopt smarter technology and stay ahead in a fast-evolving digital era.',
  stat: { value: '920+', label: 'Projects Delivered Successfully' },
}

export const services = {
  eyebrow: 'Our Service',
  title: 'Your Ultimate Solution',
  body: 'We design and build intelligent digital products that empower businesses to operate faster, smarter, and more efficiently across diverse industries.',
  items: [
    {
      title: 'Web Design',
      body: "Our Web Design service is all about creating visually stunning and user-friendly websites that leave a lasting impression on your audience. We blend creativity with functionality to deliver websites that showcase your brand's identity.",
    },
    {
      title: 'Web Development',
      body: 'Our Web Development service is focused on turning your website into a powerful digital asset. We utilize the latest technologies and industry best practices to build dynamic and scalable websites that cater to your business objectives.',
    },
    {
      title: 'Mobile App Development',
      body: 'With our Mobile App Development service, we harness the power of mobile technology to create cutting-edge applications. Our team builds feature-rich and intuitive apps for both Android and iOS platforms.',
    },
    {
      title: 'Digital Marketing',
      body: "In the digital age, marketing is a critical aspect of your business's success. Our Digital Marketing service employs data-driven strategies to enhance your brand's visibility, attract targeted traffic, and boost conversions.",
    },
  ],
}

export const caseStudy = {
  eyebrow: 'Case Study',
  title: 'Empowering Businesses Through Smart Digital',
  body: 'We craft intuitive digital products and technology solutions that help brands grow, operate efficiently, and deliver exceptional user experiences.',
  // href '#' = no detail page yet
  items: [
    { title: 'FinX', img: '/assets/img/finx.png', alt: 'FinX App UI', href: '#', body: 'A seamless and secure finance app built with user centered design to simplify digital transactions and personal money management.' },
    { title: 'CardHub', img: '/assets/img/cardhub.png', alt: 'CardHub Dashboard', href: '#', body: 'A redesigned card management interface that improves accessibility and improves navigation performance for everyday financial tasks.' },
    { title: 'SocialPilot AI', img: '/assets/img/socialpilot.png', alt: 'SocialPilot AI Dashboard', href: '#', body: 'An AI-powered platform that automates content workflows, optimizes engagement, and helps brands scale their digital presence efficiently.' },
    { title: 'WalletX', img: '/assets/img/walletx.png', alt: 'WalletX App UI', href: '#', body: 'A smart budgeting tool that provides clear financial insight through better data visualization and real-time financial monitoring.' },
  ],
}

export const footer = {
  cta: 'Let’s Work With Us',
  blurb: 'We build smart and scalable digital products, from mobile apps and web platforms to internal tools and automation systems. Our mission is to help businesses innovate faster and operate more efficiently through technology.',
  // href '#' = URL not provided yet
  socials: [
    { label: 'Facebook', href: '#' },
    { label: 'Twitter', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'Instagram', href: '#' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Copyright', href: '#' },
  ],
  contact: {
    phone: '+62 82133440727',
    email: 'Hey@somatech.com',
    address: 'Jl. Raya Soman, Sanggrahan, Purwomartani, Kec. Kalasan, Kabupaten Sleman, Daerah Istimewa Yogyakarta 55571',
  },
}

// Intro screen: brain seen from above, each lobe mapped to the skill closest to its function.
export const intro = {
  eyebrow: 'Somatech // Neural Core',
  title: 'The mind behind your product',
  hint: 'Hover over the brain to explore what we do',
  enter: 'Enter Site',
  loading: 'Initializing neural core',
  regions: [
    { side: 'L', lobe: 'frontal', name: 'Left Frontal Lobe', fn: 'Logic, reasoning & problem solving', skill: 'Backend Engineering', items: ['API design', 'Databases', 'System architecture'] },
    { side: 'R', lobe: 'frontal', name: 'Right Frontal Lobe', fn: 'Planning, creativity & decision making', skill: 'Digital Strategy & Marketing', items: ['Growth strategy', 'SEO & campaigns', 'Analytics'] },
    { side: 'L', lobe: 'parietal', name: 'Left Parietal Lobe', fn: 'Integrating signals & coordinating movement', skill: 'DevOps & Cloud', items: ['CI/CD pipelines', 'Containers', 'Monitoring'] },
    { side: 'R', lobe: 'parietal', name: 'Right Parietal Lobe', fn: 'Spatial awareness & attention to threats', skill: 'Cyber Security', items: ['Security audits', 'Hardening', 'Auth & access control'] },
    { side: 'L', lobe: 'occipital', name: 'Left Occipital Lobe', fn: 'Turning signals into what we see', skill: 'Frontend Development', items: ['Vue & React', 'TypeScript', 'WebGL & motion'] },
    { side: 'R', lobe: 'occipital', name: 'Right Occipital Lobe', fn: 'Visual perception & pattern recognition', skill: 'UI/UX Design', items: ['User research', 'Wireframes & prototypes', 'Design systems'] },
  ] as const,
}
