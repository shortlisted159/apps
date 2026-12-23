/* Work that suits you. Twenty-one kinds of work, each described by the traits it leans on (1 or 2: helps, -1 or -2: easier without).
   The directions follow which jobs scored high and low in Anni, Vainik and Mottus (2025), 68,540 people in 263 jobs; the weights are our own.
   What the person likes doing moves the list too, and the page says how much of this is a guess. */
(function (root) {
  // where people usually land on this questionnaire, roughly, so that everyone is not told to be a nurse
  const USUAL = { N: 40, E: 55, O: 58, A: 68, C: 65 };
  const LIKES = [['people', 'Helping people'], ['ideas', 'Working things out'], ['make', 'Making and designing'], ['hands', 'Working with my hands'], ['order', 'Numbers and systems'], ['lead', 'Leading and selling']];
  const JOBS = [
    { n: 'Building software', j: 'Software developer, data engineer, app developer', t: ['ideas', 'order'], w: { O5: 2, C5: 1, E2: -2, E1: -1, A5: 1, C6: 1 }, h: 'Long hours alone with a problem that will not tell you what is wrong.' },
    { n: 'Research and analysis', j: 'Scientist, data analyst, economist, UX researcher', t: ['ideas', 'order'], w: { O5: 2, C6: 2, C3: 1, E4: -1, E2: -1, A2: 1 }, h: 'Answers come slowly, and some of them are "we do not know".' },
    { n: 'Product and strategy', j: 'Product manager, consultant, founder\u2019s right hand', t: ['ideas', 'lead'], w: { O5: 2, E3: 1, O4: 2, C1: 1, E4: 1, N6: -1 }, h: 'You answer for the result without being the boss of the people who make it.' },
    { n: 'Starting things', j: 'Founder, small business owner, freelancer', t: ['lead', 'make'], w: { E3: 2, E5: 1, C4: 2, O4: 1, A4: -1, N1: -2, C6: -1 }, h: 'Nobody tells you what to do, or when you have done enough.' },
    { n: 'Selling and partnerships', j: 'Sales, business development, real estate, fundraising', t: ['lead', 'people'], w: { E1: 2, E3: 2, C4: 1, N4: -2, A5: -1, E4: 1 }, h: 'Hearing no most days, and starting the month again from zero.' },
    { n: 'Marketing and events', j: 'Brand manager, PR, event planner, social media', t: ['lead', 'make'], w: { E2: 2, E4: 1, O1: 2, E6: 1, E3: 1, N4: -1 }, h: 'Everyone has an opinion on your work, and the date never moves.' },
    { n: 'Running teams and operations', j: 'Operations manager, supply chain, hotel or store manager', t: ['lead', 'order'], w: { C5: 2, E3: 2, N6: -2, C2: 1, E4: 1, C1: 1 }, h: 'When it goes well nobody notices. When it does not, they call you.' },
    { n: 'People and culture', j: 'HR manager, recruiter, trainer, coach', t: ['people', 'lead'], w: { E1: 2, E2: 1, A6: 1, E3: 1, N2: -2, A4: 1 }, h: 'You hear everyone\u2019s side and cannot repeat any of it.' },
    { n: 'Teaching', j: 'School teacher, lecturer, tutor, instructional designer', t: ['people', 'ideas'], w: { O5: 1, A3: 2, E3: 1, O3: 1, N2: -2, C3: 1 }, h: 'You give out energy all day, and the marking comes home with you.' },
    { n: 'Therapy and counselling', j: 'Psychologist, counsellor, social worker', t: ['people', 'ideas'], w: { O3: 2, A6: 2, O5: 1, A4: 1, E4: -1, A3: 1 }, h: 'Carrying other people\u2019s hard days without taking them to bed.' },
    { n: 'Medicine and nursing', j: 'Doctor, nurse, paramedic, midwife', t: ['people', 'hands'], w: { N6: -2, A3: 2, C3: 2, C5: 1, C1: 1, N1: -1 }, h: 'Long training, long shifts, and decisions that matter on little sleep.' },
    { n: 'Therapies with a plan', j: 'Physiotherapist, speech therapist, dietitian, pharmacist', t: ['people', 'order'], w: { A3: 2, C3: 1, A4: 1, C6: 1, C2: 1, E1: 1 }, h: 'Progress is slow, and half of it depends on someone doing their exercises.' },
    { n: 'Writing and words', j: 'Writer, editor, journalist, translator, content designer', t: ['make', 'ideas'], w: { O1: 2, O3: 1, O5: 2, E2: -1, C2: -1, O2: 1 }, h: 'The blank page every morning, and being judged on something personal.' },
    { n: 'Visual design', j: 'Graphic designer, UX designer, animator, photographer', t: ['make'], w: { O2: 2, O1: 2, O4: 1, C2: -1, E3: -1, O3: 1 }, h: 'Clients who know it when they see it, and have not seen it yet.' },
    { n: 'Performing', j: 'Actor, musician, comedian, presenter, content creator', t: ['make', 'lead'], w: { O3: 2, O1: 1, E2: 2, A5: -2, N4: -1, O4: 1 }, h: 'Uneven money, and a lot of waiting to be picked.' },
    { n: 'Finance and accounting', j: 'Accountant, auditor, finance manager, actuary', t: ['order'], w: { C2: 2, C3: 2, C6: 1, O4: -2, C4: 1, N5: -1 }, h: 'The same month-end every month, and small mistakes cost a lot.' },
    { n: 'Law and policy', j: 'Lawyer, compliance officer, civil servant, policy analyst', t: ['ideas', 'order'], w: { O5: 1, C6: 2, C4: 1, A4: -2, C3: 1, E3: 1 }, h: 'Reading every line of things that were written to be hard to read.' },
    { n: 'Engineering and building', j: 'Civil or electrical engineer, architect, site manager', t: ['hands', 'order'], w: { C6: 1, C5: 2, O3: -2, C2: 1, N1: -1, O5: 1 }, h: 'Rules and safety come before the clever idea, every time.' },
    { n: 'Skilled trades and craft', j: 'Chef, carpenter, electrician, mechanic, tailor', t: ['hands', 'make'], w: { C5: 1, O5: -2, C3: 1, E2: -1, A5: 1, N6: -1, C2: 1 }, h: 'Your body does the work, so your body gets tired.' },
    { n: 'Outdoors and animals', j: 'Vet nurse, farmer, conservation, gardener, trainer', t: ['hands', 'people'], w: { A6: 2, E2: -2, O2: 1, E4: -1, C4: -1, A5: 1 }, h: 'Weather, early starts, and pay that is rarely the reason people do it.' },
    { n: 'Emergency and field work', j: 'Pilot, firefighter, armed forces, field engineer', t: ['hands', 'lead'], w: { E5: 2, N6: -2, N1: -2, C1: 1, C3: 1, O3: -1 }, h: 'Mostly calm, sometimes not at all, and rarely on your schedule.' }
  ];
  // each trait said as "you ...", when high and when low
  const SAY = {
    N1: ['you see trouble coming early', 'you do not worry much'], N2: ['you react fast', 'it takes a lot to annoy you'], N3: ['your mood dips easily', 'your mood stays steady'], N4: ['new people make you shy', 'new people do not scare you'], N5: ['you go for what you want now', 'you can wait for things'], N6: ['pressure hits you hard', 'you stay calm under pressure'],
    E1: ['you warm to people quickly', 'you take your time with people'], E2: ['busy rooms give you energy', 'you do your best thinking away from the crowd'], E3: ['you take the lead without being asked', 'you would rather do the work than run the room'], E4: ['you like a fast day', 'you like a steady pace'], E5: ['you enjoy a risk', 'you prefer things safe'], E6: ['your good mood is catching', 'you are more serious than bubbly'],
    O1: ['you imagine things vividly', 'you keep your feet on the ground'], O2: ['you notice what is beautiful', 'you care more about what works than how it looks'], O3: ['you read feelings well', 'you keep feelings out of decisions'], O4: ['you need variety', 'you like a routine you know'], O5: ['you like ideas for their own sake', 'you like practical problems more than theory'],
    A1: ['you trust people', 'you check before you trust'], A2: ['you play it straight', 'you know how to work an angle'], A3: ['you like helping', 'you look after your own work first'], A4: ['you avoid a fight', 'you do not mind an argument'], A5: ['you do not need the spotlight', 'you are happy to say what you are good at'], A6: ['other people\u2019s trouble moves you', 'you judge a case on its facts'],
    C1: ['you back yourself', 'you doubt yourself more than you should'], C2: ['you keep things in order', 'mess does not slow you down'], C3: ['you do what you said you would', 'you treat rules as advice'], C4: ['you push hard', 'you are happy with good enough'], C5: ['you finish what you start', 'starting is the hard bit for you'], C6: ['you think before you act', 'you decide fast']
  };
  function rank(fac, likes) {
    return JOBS.map(job => {
      let s = 0, t = 0; const parts = [];
      for (const f in job.w) { const d = (fac[f] - USUAL[f[0]]) * Math.sign(job.w[f]), k = Math.abs(job.w[f]); s += d * k; t += k; parts.push([f, d * k, d]); }
      parts.sort((a, b) => b[1] - a[1]);
      const hit = likes.filter(l => job.t.includes(l)).length;
      return { job, fit: s / t, score: s / t + (likes.length ? hit * 10 - (hit ? 0 : 6) : 0), hit, good: parts.filter(p => p[2] > 4).slice(0, 2).map(p => SAY[p[0]][job.w[p[0]] > 0 ? 0 : 1]), off: parts[parts.length - 1][1] < -28 ? SAY[parts[parts.length - 1][0]][job.w[parts[parts.length - 1][0]] > 0 ? 1 : 0] : null };
    }).sort((a, b) => b.score - a.score);
  }
  const api = { JOBS, LIKES, USUAL, SAY, rank };
  if (typeof module !== 'undefined') module.exports = api; else root.GrainWork = api;
})(this);
