export interface SkillItem {
  id: string;
  name: string;
  evidence: string;
}

export interface ExperienceItem {
  institution: string;
  location: string;
  roles: {
    title: string;
    period?: string;
  }[];
}

export interface ProjectItem {
  id: string;
  title: string;
  type: string;
  theme: 'green' | 'orange';
  brief: string;
  summary: string;
  flowGraphic?: {
    step: string;
    label: string;
    detail: string;
  }[];
  components?: string[];
  context?: string;
  useCases?: string[];
  photos: {
    id: string;
    title: string;
    caption: string;
  }[];
}

export interface CertificateEntry {
  key:
    | 'saha-2024'
    | 'principal-2024'
    | 'vandana-2024'
    | 'ajwani-2024'
    | 'bedi-2023'
    | 'inspire-dst-2023'
    | 'inspire-state-2024'
    | 'hackathon-2024'
    | 'debate-asian-2023'
    | 'debate-turncoat-2023';
  label: string;
  sublabel: string;
  date: string;
  issuingBody: string;
}

export interface AwardItem {
  id: string;
  title: string;
  tag: 'Research and Innovation' | 'Leadership and Character' | 'Debate';
  thumbnailPlaceholder: string;
  detail: string;
  certificates?: CertificateEntry[];
}

export const PERSONAL_INFO = {
  name: 'Adyaan Singh',
  tagline: 'First-year at VIT Vellore. I lead teams, build things, and talk to people.',
  currently: 'First year at VIT Vellore',
  email: 'singhadyaan@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/adyaan-singh-44b896296/',
  linkedinDisplay: 'linkedin.com/in/adyaan-singh-44b896296',
  aboutParagraph:
    "I'm a first-year student at VIT Vellore. At school I led two clubs, served as School Prefect and House Captain, and spent nearly three years in the Debate Club. I like projects where an idea turns into something that works: planter pots made from crop waste, an air quality monitor that switches on a water pump when the air turns bad, a science project that placed second at the A.K. Saha Memorial Contest. A lot of my work comes back to the environment. I've also done the people side: speaking in debates, managing students and events, and cold-calling companies for sponsorships with VIT's esports team. I'm looking for places where I can build, lead, and keep learning.",
  skillChips: [
    'Leadership',
    'Research Projects',
    'Innovation',
    'Entrepreneurship',
    'Event Management',
    'Sponsorship Outreach',
    'Public Speaking',
    'Debate',
  ],
};

export const SKILLS_LIST: SkillItem[] = [
  {
    id: 'leadership',
    name: 'Leadership',
    evidence:
      'President of Quantum Club and Environment Club, House Captain, School Prefect. Recognised with the Chander Ajwani Memorial Award for Excellence, Perfection and Good Human Values (2024-25).',
  },
  {
    id: 'research',
    name: 'Research and innovation',
    evidence:
      "placed second at the XIX Dr. A.K. Saha Memorial Contest for Young Scientists Experimental Projects (Aug 2024); selected for an INSPIRE Award (MANAK) for a science project; Principal's Special Award for Innovation, IT Skills and Science Research Project (2024-25); M.S. Bedi Memorial Award, Best Student of the Science Stream (2022-23).",
  },
  {
    id: 'hunger-innovation',
    name: 'Hunger for innovation',
    evidence:
      'Eco-Creativity and Innovation Hackathon 2024; Vandana Goyal Memorial Award for creativity and zeal for perfection (2024-25); built the AQI Monitoring and Alert System on Arduino.',
  },
  {
    id: 'entrepreneurship',
    name: 'Entrepreneurship',
    evidence:
      'Eco-Pots was designed to create extra income for farming communities by turning parali waste into sellable products; pitched sponsors to companies as part of the esports team.',
  },
  {
    id: 'event-management',
    name: 'Event management',
    evidence:
      'managed crowds and coordinated students as School Prefect and House Captain; part of the student council while my school hosted interschool workshops on drones, VR and technical projects; volunteered at an esports event during Gravitas at VIT.',
  },
  {
    id: 'sponsorship',
    name: 'Sponsorship outreach',
    evidence:
      "researched and contacted sales and marketing teams at gaming and tech companies by email and phone for VIT's esports team; built contacts at ASUS and XGT Gaming Tribe, who said they'd be open to joining next year because the notice was too short this time.",
  },
  {
    id: 'debate',
    name: 'Public speaking and debate',
    evidence:
      'Debate Club member for nearly three years; took part in Outspoken 2023, the inter-school multi-format debate hosted by Delhi Public School, R.K. Puram, in the Asian Parliamentary and Turncoat rounds.',
  },
];

export const EXPERIENCE_SECTIONS: ExperienceItem[] = [
  {
    institution: 'Springdales School, Dhaula Kuan, New Delhi',
    location: 'New Delhi',
    roles: [
      { title: 'School Prefect', period: 'Feb 2024 - Mar 2025' },
      { title: 'House Captain', period: 'Feb 2024 - Mar 2025' },
      { title: 'President, Quantum Club', period: 'Jan 2024 - Mar 2025' },
      { title: 'President, Environment Club', period: 'Apr 2023 - Mar 2025' },
      { title: 'Member, Debate Club', period: 'Aug 2022 - Mar 2025' },
    ],
  },
  {
    institution: 'VIT Vellore',
    location: 'Vellore, Tamil Nadu',
    roles: [{ title: 'Esports team volunteer, sponsorship lead' }],
  },
];

export const PROJECTS_LIST: ProjectItem[] = [
  {
    id: 'aqi-system',
    title: 'AQI Level Monitoring and Alert System (Arduino + MQ-135)',
    type: 'Academic project',
    theme: 'green',
    brief:
      'A low-cost system that senses air quality, decides whether it is safe, and triggers a DC water pump when pollution exceeds threshold.',
    summary:
      'A low-cost system that senses air quality, decides whether it is safe, and responds. An MQ-135 gas sensor (detects NH3, NOx, alcohol, benzene, smoke, CO2 and other gases) feeds an Arduino. The Arduino shows the AQI value and status on an LCD, lights green, blue or red status LEDs, sounds a buzzer, and switches on a relay-driven DC water pump when the reading goes above a set threshold. The pump turns off when the value falls back below it.',
    flowGraphic: [
      { step: '01', label: 'Power', detail: '9/12 V regulated to 5 V by a 7805' },
      { step: '02', label: 'Sense', detail: 'MQ-135 gas sensor' },
      { step: '03', label: 'Decide', detail: 'Arduino microcontroller logic' },
      { step: '04', label: 'Act', detail: 'LCD, LEDs, buzzer, relay & water pump' },
    ],
    components: [
      'Arduino',
      'MQ-135 gas sensor',
      '7805 regulator',
      'LCD with contrast potentiometer',
      'Status LEDs (Green / Blue / Red)',
      'Buzzer',
      'Relay module',
      'DC water pump',
    ],
    context:
      'poor air quality is linked to lung disease, heart disease and asthma; cities use anti-smog guns that spray water to bind dust, and this project adds a small-scale version of that response.',
    useCases: [
      'Indoor air quality monitoring',
      'Industrial perimeter sensing',
      'Roadside pollution alert points',
      'Public environmental data display',
    ],
    photos: [
      { id: 'aqi-build', title: 'Photo of the Build', caption: 'Assembled breadboard & chassis with LCD display and DC pump' },
    ],
  },
  {
    id: 'eco-pots',
    title: 'Eco-Pots',
    type: 'Environmental Innovation & Social Enterprise',
    theme: 'green',
    brief:
      'Planter pots made from parali (stubble) waste, aimed at parali burning and plastic pollution, using simple, accessible materials and creating potential income for farming communities.',
    summary:
      'Eco-Pots: planter pots made from parali (stubble) waste, aimed at parali burning and plastic pollution, using simple, accessible materials and creating potential income for farming communities. Selected for an INSPIRE Award (MANAK), took part in the District/State Level Exhibition and Project Competition (Feb 2024), and attended a 3-day innovation workshop at IIT Delhi.',
    context:
      'Every autumn, crop residue (parali) burning causes severe seasonal smog across northern India. Eco-Pots replaces disposable plastic nursery containers with biodegradable pots compacted from agricultural stubble, helping prevent open-field fires and generating rural micro-income.',
    components: [
      'Agricultural stubble (Parali)',
      'Natural organic binding agent',
      'Mechanical compaction press',
      'Biodegradable nursery mold',
    ],
    useCases: [
      'Agricultural stubble utilization',
      'Replacement for black plastic nursery bags',
      'Supplemental revenue generation for farmers',
      'School & municipal urban gardening',
    ],
    photos: [
      { id: 'eco-process', title: 'Stubble Processing & Mold', caption: 'Raw parali shredding and organic binder formulation' },
      { id: 'eco-pots-finished', title: 'Finished Biodegradable Planters', caption: 'Durable nursery planters before soil filling' },
      { id: 'eco-exhibition', title: 'INSPIRE Exhibition & IIT Delhi Workshop', caption: 'State exhibition presentation display and prototype testing' },
    ],
  },
  {
    id: 'space-adaptation',
    title: 'Space Adaptation Syndrome Project',
    type: 'Scientific Research & Experimental Inquiry',
    theme: 'orange',
    brief:
      "Explored ways to reduce disorientation caused by conflicting sensory signals in microgravity, to support astronauts' spatial awareness.",
    summary:
      "Space Adaptation Syndrome project: explored ways to reduce disorientation caused by conflicting sensory signals in microgravity, to support astronauts' spatial awareness. Placed second at the A.K. Saha Memorial Contest (Aug 2024).",
    context:
      "In microgravity environments, astronauts frequently suffer from neurovestibular disorientation and space motion sickness due to conflicting signals between the visual field and inner-ear vestibular otoliths. This project modeled tactile and visual spatial cues to stabilize orientation during orbital transitions.",
    components: [
      'Sensory conflict experimental protocol',
      'Visual horizon anchoring indicators',
      'Tactile orientation apparatus',
      'Experimental trial logs & analysis',
    ],
    useCases: [
      'Astronaut pre-flight conditioning',
      'Orbital habitat spatial anchoring',
      'Motion sickness mitigation in extreme environments',
    ],
    photos: [
      { id: 'space-poster', title: 'Research Poster & Data Analysis', caption: 'Experimental methodology presented at A.K. Saha Memorial Contest' },
      { id: 'space-apparatus', title: 'Sensory Testing Apparatus', caption: 'Prototype testing setup for conflict signal simulation' },
    ],
  },
];

export const AWARDS_LIST: AwardItem[] = [
  {
    id: 'award-saha',
    title: 'Second position, XIX Dr. A.K. Saha Memorial Contest for Young Scientists Experimental Projects (Aug 2024)',
    tag: 'Research and Innovation',
    thumbnailPlaceholder: 'Dr. A.K. Saha Memorial Contest — 2nd Position Certificate',
    detail:
      'Awarded second place for experimental scientific research on Space Adaptation Syndrome and sensory disorientation.',
    certificates: [
      {
        key: 'saha-2024',
        label: 'A.K. Saha Memorial Contest — II Position',
        sublabel: 'Official Young Scientists Experimental Projects Certificate',
        date: 'August 9th, 2024',
        issuingBody: 'Springdales School, Dhaula Kuan',
      },
    ],
  },
  {
    id: 'award-principal',
    title: "Principal's Special Award for Innovation, IT Skills and Science Research Project (2024-25)",
    tag: 'Research and Innovation',
    thumbnailPlaceholder: "Principal's Special Award for Innovation — Certificate",
    detail:
      'Conferred by Springdales School for demonstrative innovation across scientific research and computer technology.',
    certificates: [
      {
        key: 'principal-2024',
        label: "Principal's Special Award",
        sublabel: 'Innovation, IT Skills & Science Research Project',
        date: 'November 29th, 2024',
        issuingBody: 'Springdales School, Dhaula Kuan',
      },
    ],
  },
  {
    id: 'award-vandana',
    title: 'Vandana Goyal Memorial Award for creativity and zeal for perfection (2024-25)',
    tag: 'Research and Innovation',
    thumbnailPlaceholder: 'Vandana Goyal Memorial Award — Certificate',
    detail:
      'Recognised for sustained creativity, original thinking, and dedication to experimental perfection.',
    certificates: [
      {
        key: 'vandana-2024',
        label: 'The Vandana Goyal Memorial Award',
        sublabel: 'Creativity and Zeal for Perfection',
        date: 'November 29th, 2024',
        issuingBody: 'Springdales School, Dhaula Kuan',
      },
    ],
  },
  {
    id: 'award-ajwani',
    title: 'Chander Ajwani Memorial Award for Excellence, Perfection and Good Human Values (2024-25)',
    tag: 'Leadership and Character',
    thumbnailPlaceholder: 'Chander Ajwani Memorial Award — Certificate',
    detail:
      'Awarded for leadership, integrity, and consistent service as School Prefect, House Captain, and Club President.',
    certificates: [
      {
        key: 'ajwani-2024',
        label: 'The Chander Ajwani Memorial Award',
        sublabel: 'Excellence, Perfection and Good Human Values',
        date: 'November 29th, 2024',
        issuingBody: 'Springdales School, Dhaula Kuan',
      },
    ],
  },
  {
    id: 'award-bedi',
    title: 'M.S. Bedi Memorial Award, Best Student of the Science Stream (2022-23)',
    tag: 'Research and Innovation',
    thumbnailPlaceholder: 'M.S. Bedi Memorial Award — Best Student Certificate',
    detail:
      'Conferred upon the top-performing science student for academic consistency and laboratory inquiry.',
    certificates: [
      {
        key: 'bedi-2023',
        label: 'The M.S. Bedi Memorial Award',
        sublabel: 'Best Student of the Science stream',
        date: 'November 30th, 2023',
        issuingBody: 'Springdales School, Dhaula Kuan',
      },
    ],
  },
  {
    id: 'award-inspire',
    title: 'INSPIRE Award (MANAK), Department of Science and Technology (Jan 2023), and District/State Level Exhibition and Project Competition (Feb 2024)',
    tag: 'Research and Innovation',
    thumbnailPlaceholder: 'INSPIRE Award MANAK — DST Certificate',
    detail:
      'Selected for national project fellowship by the Government of India Department of Science & Technology for Eco-Pots.',
    certificates: [
      {
        key: 'inspire-dst-2023',
        label: 'DST INSPIRE MANAK Certificate of Award (Rs. 10,000/-)',
        sublabel: 'Govt. of India Department of Science & Technology',
        date: '07 January 2023',
        issuingBody: 'Department of Science & Technology, Govt. of India',
      },
      {
        key: 'inspire-state-2024',
        label: 'District/State Level Exhibition Certificate',
        sublabel: 'Directorate of Education Science Branch',
        date: 'February 6-8, 2024',
        issuingBody: 'GNCT of Delhi Science Branch',
      },
    ],
  },
  {
    id: 'award-hackathon',
    title: 'Eco-Creativity and Innovation Hackathon 2024, recognition for impactful and innovative participation (certificate signed by the Ministry of Environment, Forest and Climate Change and Amazon Future Engineer)',
    tag: 'Research and Innovation',
    thumbnailPlaceholder: 'Eco-Creativity Hackathon — MoEFCC & Amazon Certificate',
    detail:
      'Awarded for impactful environmental innovation, co-signed by the Ministry of Environment, Forest and Climate Change.',
    certificates: [
      {
        key: 'hackathon-2024',
        label: 'Eco-Creativity & Innovation Hackathon 2024',
        sublabel: 'Ministry of Environment, Forest & Climate Change and Amazon Future Engineer',
        date: '2024',
        issuingBody: 'MoEFCC, Amazon Future Engineer, Pi Jam Foundation',
      },
    ],
  },
  {
    id: 'award-debate',
    title: 'Outspoken 2023, Delhi Public School R.K. Puram: certificates of participation for the Asian Parliamentary and Turncoat rounds',
    tag: 'Debate',
    thumbnailPlaceholder: 'Outspoken 2023 DPS R.K. Puram — Debate Certificates',
    detail:
      'Competed in rigorous Asian Parliamentary format and Turncoat rounds at inter-school level.',
    certificates: [
      {
        key: 'debate-asian-2023',
        label: 'Asian Parliamentary Round Certificate',
        sublabel: 'Outspoken 2023 Inter-School Multi-Format Debate',
        date: 'Sept 30 & Oct 7, 2023',
        issuingBody: 'Delhi Public School, R. K. Puram (DebSoc)',
      },
      {
        key: 'debate-turncoat-2023',
        label: 'Turncoat Round Certificate',
        sublabel: 'Outspoken 2023 Inter-School Multi-Format Debate',
        date: 'Sept 30 & Oct 7, 2023',
        issuingBody: 'Delhi Public School, R. K. Puram (DebSoc)',
      },
    ],
  },
];
