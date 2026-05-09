// Simple in-memory auth store using localStorage
export const authStore = {
  getUser: () => {
    try {
      const raw = localStorage.getItem('pais_user');
      const user = raw ? JSON.parse(raw) : null;
      if (user) {
        // Initialize new fields if missing
        if (user.referralCount === undefined) user.referralCount = 0;
        if (user.dailyEarnings === undefined) user.dailyEarnings = 0;
        if (user.lastEarningReset === undefined) user.lastEarningReset = new Date().toDateString();
        if (user.cycleStartDate === undefined) user.cycleStartDate = new Date().toISOString();
        if (user.unlockedTasks === undefined) user.unlockedTasks = [];
        if (user.completedTasks === undefined) user.completedTasks = [];
        
        // Reset daily earnings if it's a new day
        const today = new Date().toDateString();
        if (user.lastEarningReset !== today) {
          user.dailyEarnings = 0;
          user.lastEarningReset = today;
          authStore.setUser(user);
        }
      }
      return user;
    } catch { return null; }
  },
  setUser: (user) => {
    localStorage.setItem('pais_user', JSON.stringify(user));
  },
  logout: () => {
    localStorage.removeItem('pais_user');
  }
};

// Fake users DB in localStorage
export const usersDb = {
  getAll: () => {
    try {
      const raw = localStorage.getItem('pais_users_db');
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  save: (users) => {
    localStorage.setItem('pais_users_db', JSON.stringify(users));
  },
  findByEmail: (email) => {
    return usersDb.getAll().find(u => u.email === email.toLowerCase()) || null;
  },
  add: (user) => {
    const users = usersDb.getAll();
    users.push(user);
    usersDb.save(users);
  }
};

// Survey data (14 tasks @ ~75 KSh avg = ~1,050 KSh/day potential)
export const surveys = [
  { id: 1, title: 'AI & Future of Work', reward: '600-700', time: '5-8 min', category: 'Technology', subCategory: 'AI & Automation', locked: true, compulsory: true, icon: '🤖', type: 'survey',
    questions: ['Do you think AI will replace your current job?','Have you used ChatGPT for productivity?','Should AI be regulated by governments?','Is AI making humans less creative?','Would you trust an AI doctor?','Can AI ever have real emotions?','Is AI the biggest invention since the internet?'] },
  { id: 2, title: 'Digital Currency Pulse', reward: '600-700', time: '6-10 min', category: 'Finance', subCategory: 'Crypto & Web3', locked: true, compulsory: true, icon: '₿', type: 'survey',
    questions: ['Do you believe Bitcoin is a safe investment?','Would you use a government-backed digital currency?','Is cash becoming obsolete?','Have you ever bought an NFT?','Do you trust digital wallets more than physical ones?','Is crypto the future of global trade?','Have you ever lost money in crypto?'] },
  { id: 3, title: 'Eco-Conscious Living', reward: '600-700', time: '5-7 min', category: 'Lifestyle', subCategory: 'Sustainability', locked: true, compulsory: true, icon: '🌱', type: 'survey',
    questions: ['Are you willing to pay 20% more for plastic-free packaging?','Do you track your daily carbon footprint?','Is climate change your top concern?','Do you prefer second-hand clothes?','Should meat be taxed for its environmental impact?','Do you think individuals can stop climate change?','Have you ever joined a climate protest?'] },
  { id: 4, title: 'Mental Health in Tech', reward: '600-700', time: '4-6 min', category: 'Health', subCategory: 'Mental Wellness', locked: true, compulsory: true, icon: '🧠', type: 'survey',
    questions: ['Does social media affect your sleep quality?','Should companies provide mandatory mental health days?','Is remote work better for your mental health?','Do you feel "digital burnout" often?','Is there enough talk about mental health in Kenya?','Do you use apps for meditation?','Are you comfortable talking to your boss about stress?'] },
  { id: 5, title: 'Smart Home Evolution', reward: '600-700', time: '5-8 min', category: 'Technology', subCategory: 'Home Automation', locked: true, compulsory: true, icon: '🏠', type: 'survey',
    questions: ['Do you trust smart speakers with your privacy?','Which smart home device is most essential?','Is a "smart home" worth the cost?','Do you worry about hackers entering your home network?','Should every home be smart by 2030?','Do you use voice commands often?','Is technology making us lazier at home?'] },
  { id: 6, title: 'Logic: Pattern Recognition', reward: '600-700', time: '7-10 min', category: 'Puzzle', subCategory: 'Visual Logic', locked: true, compulsory: true, icon: '🎯', type: 'puzzle' },
  { id: 7, title: 'Streaming vs. Cinema', reward: '600-700', time: '5-7 min', category: 'Media', subCategory: 'Entertainment', locked: true, compulsory: true, icon: '🎬', type: 'survey',
    questions: ['When was the last time you went to a movie theater?','Is Netflix better than local TV?','Do you prefer binge-watching over weekly episodes?','Should movie theaters disappear?','Do you share your streaming passwords?','Is streaming quality good enough in your area?','Would you pay for a theater-only release at home?'] },
  { id: 8, title: 'Remote Work Reality', reward: '600-700', time: '6-8 min', category: 'Work', subCategory: 'Career Trends', locked: true, compulsory: true, icon: '💻', type: 'survey',
    questions: ['Are you more productive working from home?','Do you miss office small talk?','Should companies pay for your home office setup?','Is "work from anywhere" a human right?','Do you work in your pajamas?','Is it harder to get promoted remotely?','Will offices exist in 50 years?'] },
  { id: 9, title: 'E-Learning Effectiveness', reward: '600-700', time: '8-12 min', category: 'Education', subCategory: 'EdTech', locked: true, compulsory: true, icon: '🎓', type: 'survey',
    questions: ['Are online degrees as valuable as physical ones?','Is YouTube your primary learning tool?','Do you find online classes boring?','Should university be free and online?','Is self-learning better than classroom learning?','Have you finished an entire online course?','Is digital literacy more important than math?'] },
  { id: 10, title: 'Fitness Tech Trends', reward: '600-700', time: '5-8 min', category: 'Health', subCategory: 'Fitness', locked: true, compulsory: true, icon: '⌚', type: 'survey',
    questions: ['Do you use a smartwatch to track steps?','Are AI fitness coaches effective?','Do you post your workouts on social media?','Is gym equipment becoming outdated?','Do you follow fitness influencers?','Is a heart rate monitor necessary?','Does tech motivate you to exercise more?'] },
  { id: 11, title: 'Sustainable Fashion', reward: '600-700', time: '7-10 min', category: 'Lifestyle', subCategory: 'Ethical Fashion', locked: true, compulsory: true, icon: '👕', type: 'survey',
    questions: ['Do you check where your clothes are made?','Is fast fashion a crime against nature?','Is second-hand shopping the future?','Would you wear clothes made of recycled plastic?','Do you stop buying from unethical brands?','Is "quality over quantity" your fashion rule?','Should luxury brands be more transparent?'] },
  { id: 12, title: 'Logic: Color Sequence', reward: '600-700', time: '5-8 min', category: 'Puzzle', subCategory: 'Memory Test', locked: true, compulsory: true, icon: '🎨', type: 'puzzle' },
  { id: 13, title: 'Modern Dating Dynamics', reward: '600-700', time: '7-10 min', category: 'Social', subCategory: 'Relationships', locked: true, compulsory: true, icon: '💖', type: 'survey',
    questions: ['Are dating apps the best way to meet people?','Does "ghosting" bother you?','Is Chivalry dead in the 21st century?','Should the first date bill be split?','Is "love at first sight" real?','Do you check a date\'s social media first?','Is long-distance relationship possible with tech?'] },
  { id: 14, title: 'Space Exploration Interest', reward: '600-700', time: '10-15 min', category: 'Science', subCategory: 'Aerospace', locked: true, compulsory: true, icon: '🚀', type: 'survey',
    questions: ['Would you take a trip to Mars if it was safe?','Is space tourism a waste of money?','Should we colonize the Moon?','Are aliens real?','Is NASA or SpaceX more important?','Should we focus on Earth instead of Mars?','Would you live in a space station for a year?'] },
];

// Live withdrawals feed
export const liveWithdrawals = [
  { amount: 6800, phone: '+25472***114', time: '41 minutes ago', message: 'Another satisfied member earned!' },
  { amount: 2500, phone: '+25471***392', time: '1 hour ago', message: 'Instant M-Pesa payment received!' },
  { amount: 4200, phone: '+25470***827', time: '2 hours ago', message: 'Quick and seamless withdrawal!' },
  { amount: 1800, phone: '+25478***543', time: '3 hours ago', message: 'Keep earning and withdrawing!' },
  { amount: 9500, phone: '+25479***211', time: '5 hours ago', message: 'Highest earner this week!' },
];

// Welcome survey questions
export const welcomeQuestions = [
  {
    id: 1,
    question: 'What is your age range?',
    options: ['Under 18', '18-24 years', '25-34 years', '35-44 years', '45+ years'],
    type: 'single'
  },
  {
    id: 2,
    question: 'What is your highest education level?',
    options: ['Primary School', 'Secondary School', 'Diploma/Certificate', 'University Degree', 'Postgraduate'],
    type: 'single'
  },
  {
    id: 3,
    question: 'What is your current occupation?',
    options: ['Student', 'Employed (Full-time)', 'Employed (Part-time)', 'Self-employed', 'Unemployed'],
    type: 'single'
  },
  {
    id: 4,
    question: 'Which services do you use regularly? (Select all that apply)',
    options: ['M-Pesa mobile money', 'Online banking', 'Mobile data/Internet', 'Ride-hailing apps', 'Food delivery apps'],
    type: 'multiple'
  },
  {
    id: 5,
    question: 'Have you participated in online surveys before?',
    options: ['This is my first time', 'Yes, occasionally', 'Yes, regularly', 'Yes, I\'m an experienced surveyor'],
    type: 'single'
  }
];

// Generate referral code
export const generateReferralCode = (name) => {
  const prefix = 'REF';
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = prefix;
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};
