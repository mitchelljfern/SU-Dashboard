// Sample gyms. Shape = what the builder form + Claude copy fields will produce.
// Form fields: name, type, city, address, phone, hours, schedule, photos, logo.
// Claude fields (copy only): hero.h, hero.p, programs[].blurb, about, offer.*, faq[].
const I = f => `img/${f}.jpg`;
module.exports = {
  mat: {
    name: 'Harbor Jiu Jitsu', short: 'Harbor', type: 'Jiu jitsu', city: 'Long Beach, CA',
    address: '2140 Anaheim St, Long Beach, CA', phone: '(562) 555-0148',
    hours: [['Mon to Fri', '6 AM to 9 PM'], ['Sat', '9 AM to 1 PM'], ['Sun', 'Closed']],
    hero: { h: 'Step on the mat this week.', p: 'Gi, no-gi, and kids classes for every level in Long Beach.' },
    photos: { hero: I('1747331796135-0e2354a712e4'), a: I('1780476870650-5f5ef733c78e'), b: I('1682545888368-587f56efd06e') },
    programs: [
      { name: 'Fundamentals', blurb: 'Escapes, guards, and takedowns, taught step by step.', tag: 'white' },
      { name: 'No-Gi', blurb: 'Fast-paced grappling in shorts and a rash guard.', tag: 'blue' },
      { name: 'Kids Jiu Jitsu', blurb: 'Confidence and focus for ages 5 to 13.', tag: 'orange' },
    ],
    schedule: [
      ['Mon', '6:00 AM', 'Fundamentals'], ['Mon', '5:00 PM', 'Kids Jiu Jitsu'], ['Mon', '7:00 PM', 'No-Gi'],
      ['Tue', '12:00 PM', 'Fundamentals'], ['Tue', '7:00 PM', 'Fundamentals'],
      ['Wed', '6:00 AM', 'No-Gi'], ['Wed', '5:00 PM', 'Kids Jiu Jitsu'], ['Wed', '7:00 PM', 'Fundamentals'],
      ['Thu', '12:00 PM', 'No-Gi'], ['Thu', '7:00 PM', 'No-Gi'],
      ['Fri', '6:00 AM', 'Fundamentals'], ['Fri', '5:00 PM', 'Kids Jiu Jitsu'],
      ['Sat', '10:00 AM', 'Open Mat'],
    ],
    coaches: [
      { name: 'Marcus Reyes', role: 'Head Coach, Black Belt', photo: I('1682545888368-587f56efd06e') },
      { name: 'Dana Ortiz', role: 'Kids Coach, Brown Belt', photo: I('1585537884613-1a9bcd024983') },
    ],
    offer: { h: 'Your first class is free.', p: 'Borrow a gi, meet the coaches, and train with us.', cta: 'Book A Free Class' },
    faq: [
      ['Do I need experience?', 'No. Most members started in Fundamentals with zero experience.'],
      ['What should I bring?', 'Water and comfortable clothes. We lend you a gi for your first class.'],
      ['How much is a membership?', 'Plans start at $149 a month. Ask us at your free class.'],
      ['Is it safe for beginners?', 'Yes. Coaches pair you with experienced partners and you set the pace.'],
    ],
  },
  foundry: {
    name: 'Foundry Strength', short: 'Foundry', type: 'Strength and conditioning', city: 'Phoenix, AZ',
    address: '415 E Camelback Rd, Phoenix, AZ', phone: '(602) 555-0193',
    hours: [['Mon to Fri', '5 AM to 8 PM'], ['Sat', '7 AM to 12 PM'], ['Sun', '8 AM to 11 AM']],
    hero: { h: 'Lift heavy. Get\u00a0coached.', p: 'Small group barbell training in central Phoenix.' },
    photos: { hero: I('1604335788369-94f349ae5243'), a: I('1770026136877-8ddf98cd6500'), b: I('1669322779651-5ca89652492e') },
    programs: [
      { name: 'Barbell Club', blurb: 'Squat, press, and deadlift with a written plan and a coach.' },
      { name: 'Conditioning', blurb: '45 minutes of sleds, rowers, and kettlebells.' },
      { name: 'Open Gym', blurb: 'Your own program on our racks, any time we are open.' },
    ],
    schedule: [
      ['Mon', '5:30 AM', 'Barbell Club'], ['Mon', '12:00 PM', 'Conditioning'], ['Mon', '6:00 PM', 'Barbell Club'],
      ['Tue', '5:30 AM', 'Conditioning'], ['Tue', '6:00 PM', 'Conditioning'],
      ['Wed', '5:30 AM', 'Barbell Club'], ['Wed', '12:00 PM', 'Conditioning'], ['Wed', '6:00 PM', 'Barbell Club'],
      ['Thu', '5:30 AM', 'Conditioning'], ['Thu', '6:00 PM', 'Conditioning'],
      ['Fri', '5:30 AM', 'Barbell Club'], ['Fri', '6:00 PM', 'Barbell Club'],
      ['Sat', '8:00 AM', 'Conditioning'],
    ],
    coaches: [
      { name: 'Jess Whitaker', role: 'Owner and Head Coach', photo: I('1772450014622-1c209d012c2e') },
      { name: 'Andre Cole', role: 'Strength Coach', photo: I('1534368270820-9de3d8053204') },
    ],
    offer: { h: 'Try a free intro session.', p: 'One hour with a coach to learn the lifts and set your plan.', cta: 'Book My Intro' },
    faq: [
      ['I have never lifted. Can I join?', 'Yes. Every new member starts with a coached intro session.'],
      ['How big are the classes?', 'Eight people at most, so the coach sees every rep.'],
      ['How much does it cost?', 'Unlimited classes are $189 a month. Open Gym is $79.'],
      ['Do you have showers?', 'Yes, two private showers and day lockers.'],
    ],
  },
  stillwater: {
    name: 'Stillwater Yoga', short: 'Stillwater', type: 'Yoga', city: 'Boise, ID',
    address: '802 W Bannock St, Boise, ID', phone: '(208) 555-0126',
    hours: [['Mon to Fri', '6 AM to 8 PM'], ['Sat and Sun', '8 AM to 12 PM']],
    hero: { h: 'Room to breathe in downtown Boise.', p: 'Slow flow, power, and restorative classes in a quiet, sunlit studio.' },
    photos: { hero: I('1763403921315-f2ef8697199f'), a: I('1761035005546-62b8018b212a'), b: I('1761034114082-c2d63456a82a'), c: I('1651077920873-ac1be1b82290') },
    programs: [
      { name: 'Slow Flow', blurb: 'Steady movement linked to breath. Great for new students.' },
      { name: 'Power Vinyasa', blurb: 'A strong, sweaty practice in a warm room.' },
      { name: 'Restore', blurb: 'Long, supported holds to reset your body and mind.' },
    ],
    schedule: [
      ['Mon', '6:30 AM', 'Power Vinyasa'], ['Mon', '12:00 PM', 'Slow Flow'], ['Mon', '6:00 PM', 'Restore'],
      ['Tue', '9:00 AM', 'Slow Flow'], ['Tue', '5:30 PM', 'Power Vinyasa'],
      ['Wed', '6:30 AM', 'Power Vinyasa'], ['Wed', '12:00 PM', 'Slow Flow'], ['Wed', '6:00 PM', 'Restore'],
      ['Thu', '9:00 AM', 'Slow Flow'], ['Thu', '5:30 PM', 'Power Vinyasa'],
      ['Fri', '6:30 AM', 'Power Vinyasa'], ['Fri', '12:00 PM', 'Slow Flow'],
      ['Sat', '9:00 AM', 'Slow Flow'], ['Sun', '10:00 AM', 'Restore'],
    ],
    coaches: [
      { name: 'Leah Morgan', role: 'Founder, E-RYT 500', photo: I('1626444232874-e72c020eeb0e') },
      { name: 'Sam Patel', role: 'Teacher, RYT 200', photo: I('1651077920873-ac1be1b82290') },
    ],
    offer: { h: 'Your first week is $20.', p: 'Unlimited classes for seven days. Mats and towels included.', cta: 'Start My Week' },
    faq: [
      ['I am new to yoga. Where do I start?', 'Slow Flow. Teachers offer options for every pose.'],
      ['Do I need my own mat?', 'No. Mats, blocks, and towels are free to use.'],
      ['How hot is the warm room?', 'About 85 degrees for Power Vinyasa. Other classes are not heated.'],
      ['What are memberships?', 'Unlimited is $129 a month. Class packs start at $80 for five.'],
    ],
  },
  pulse: {
    name: 'Pulse Ride', short: 'Pulse', type: 'Indoor cycling and HIIT', city: 'Austin, TX',
    address: '1100 S Lamar Blvd, Austin, TX', phone: '(512) 555-0177',
    hours: [['Mon to Fri', '5:30 AM to 8 PM'], ['Sat and Sun', '8 AM to 1 PM']],
    hero: { h: 'Lights down. Music up.', p: '45 minute rides and HIIT classes on South Lamar.' },
    photos: { hero: I('1784819482837-f6821e0c426b'), a: I('1784819482818-36e4b287d6dd'), b: I('1669322779651-5ca89652492e'), c: I('1760031670160-4da44e9596d0') },
    programs: [
      { name: 'Rhythm Ride', blurb: 'Climbs and sprints set to the beat.', level: 3 },
      { name: 'HIIT 45', blurb: 'Intervals with ropes, sleds, and bodyweight.', level: 4 },
      { name: 'Ride and Lift', blurb: '30 minutes on the bike, 15 with weights.', level: 3 },
    ],
    schedule: [
      ['Mon', '6:00 AM', 'Rhythm Ride'], ['Mon', '12:00 PM', 'HIIT 45'], ['Mon', '6:00 PM', 'Ride and Lift'],
      ['Tue', '6:00 AM', 'HIIT 45'], ['Tue', '6:00 PM', 'Rhythm Ride'],
      ['Wed', '6:00 AM', 'Rhythm Ride'], ['Wed', '12:00 PM', 'HIIT 45'], ['Wed', '6:00 PM', 'Ride and Lift'],
      ['Thu', '6:00 AM', 'HIIT 45'], ['Thu', '6:00 PM', 'Rhythm Ride'],
      ['Fri', '6:00 AM', 'Ride and Lift'], ['Sat', '9:00 AM', 'Rhythm Ride'], ['Sun', '10:00 AM', 'HIIT 45'],
    ],
    coaches: [
      { name: 'Tori James', role: 'Lead Ride Coach', photo: I('1784819482818-36e4b287d6dd') },
      { name: 'Chris Nguyen', role: 'HIIT Coach', photo: I('1669322779651-5ca89652492e') },
    ],
    offer: { h: 'Your first ride is on us.', p: 'Shoes, water, and a towel are waiting on your bike.', cta: 'Claim My Free Ride' },
    faq: [
      ['Do I need cycling shoes?', 'No. We have clip-in shoes in every size, free for members.'],
      ['How hard is a class?', 'You control the resistance, so any fitness level can ride.'],
      ['When should I arrive?', 'Ten minutes early for your first class so we can set up your bike.'],
      ['How much is it?', 'Ten rides are $180. Unlimited is $169 a month.'],
    ],
  },
  eastside: {
    name: 'Eastside Fitness', short: 'Eastside', type: 'Neighborhood gym', city: 'Columbus, OH',
    address: '1550 E Main St, Columbus, OH', phone: '(614) 555-0162',
    hours: [['Mon to Fri', '5 AM to 11 PM'], ['Sat and Sun', '7 AM to 9 PM']],
    hero: { h: 'Open early. Open late.', p: 'Your neighborhood gym on East Main, with weights, cardio, and classes.' },
    photos: { hero: I('1723117418183-2422c62a5a75'), a: I('1649789248266-ef1c7f744f6f'), b: I('1638805981949-362f5964521e'), c: I('1633394782240-f81aba3f850d'), d: I('1669989179336-b2234d2878df') },
    programs: [
      { name: 'Open Gym', blurb: 'Racks, dumbbells to 120 lb, and 30 cardio machines.' },
      { name: 'Group Classes', blurb: 'Bootcamp, spin, and stretch, included in every plan.' },
      { name: 'Personal Training', blurb: 'One on one coaching built around your goals.' },
    ],
    schedule: [
      ['Mon', '6:00 AM', 'Bootcamp'], ['Mon', '6:30 PM', 'Spin'],
      ['Tue', '9:00 AM', 'Stretch'], ['Tue', '6:30 PM', 'Bootcamp'],
      ['Wed', '6:00 AM', 'Bootcamp'], ['Wed', '6:30 PM', 'Spin'],
      ['Thu', '9:00 AM', 'Stretch'], ['Thu', '6:30 PM', 'Bootcamp'],
      ['Fri', '6:00 AM', 'Spin'], ['Sat', '9:00 AM', 'Bootcamp'], ['Sun', '10:00 AM', 'Stretch'],
    ],
    plans: [
      { name: 'Basic', price: '$29', per: 'a month', items: ['Open gym, all hours', 'Locker room'] },
      { name: 'Plus', price: '$49', per: 'a month', items: ['Everything in Basic', 'All group classes', 'One guest pass a month'], main: true },
      { name: 'Coached', price: '$199', per: 'a month', items: ['Everything in Plus', 'Four training sessions'] },
    ],
    coaches: [
      { name: 'Rob Turner', role: 'Owner', photo: I('1628935291759-bbaf33a66dc6') },
      { name: 'Keisha Brooks', role: 'Head Trainer', photo: I('1683889842937-bfd75dbc4a81') },
    ],
    offer: { h: 'Try us free for a day.', p: 'Bring a friend. No sign up fee if you join this month.', cta: 'Get A Day Pass' },
    faq: [
      ['Is there a contract?', 'No. Plans are month to month and you can cancel any time.'],
      ['Is the gym accessible?', 'Yes. Step-free entry, an accessible locker room, and wide aisles.'],
      ['Can I bring a guest?', 'Plus members get one free guest pass every month.'],
      ['Is parking free?', 'Yes, there is a free lot behind the building.'],
    ],
  },
};

// Round 2 martial arts sample (Dec 16): dark-first, card-based, inspired by the CMJJ site's structure.
{
  const m = module.exports.mat;
  module.exports.dojo = Object.assign({}, m, {
    hero: { h: 'Ego-free jiu jitsu.', p: 'Black belt coaching, small classes, and beginners welcome on every mat in Long Beach.' },
    coaches: [{ name: 'Marcus Reyes', role: 'Head Coach, Black Belt', photo: I('1682545888368-587f56efd06e') }, { name: 'Dana Ortiz', role: 'Coach, Brown Belt', photo: I('1585537884613-1a9bcd024983') }],
    faq: m.faq.map(([q, a]) => q.startsWith('How much') ? [q, 'Unlimited is $169 a month, and your first class is free.'] : [q, a]),
    photos: { hero: I('1688744251358-1a195a6a6e66'), a: I('1780476870650-5f5ef733c78e') },
    today: 'Wed',
    programs: [
      { name: 'Fundamentals', level: 'New to jiu jitsu', blurb: 'Escapes, guards, and takedowns, taught step by step.', tag: 'white', photo: I('1677170202299-d2edadfa76a1') },
      { name: 'Advanced Gi', level: 'Blue belt and up', blurb: 'Live rounds and deeper technique in the gi.', tag: 'purple', photo: I('1688744249032-712f58613005') },
      { name: 'No-Gi', level: 'All levels', blurb: 'Fast-paced grappling in shorts and a rash guard.', tag: 'blue', photo: I('1780476870650-5f5ef733c78e') },
    ],
    schedule: [
      ['Mon', '6:00 AM', 'Fundamentals'], ['Mon', '6:00 PM', 'Fundamentals'], ['Mon', '7:15 PM', 'Advanced Gi'],
      ['Tue', '12:00 PM', 'No-Gi'], ['Tue', '6:00 PM', 'Fundamentals'], ['Tue', '7:15 PM', 'No-Gi'],
      ['Wed', '6:00 AM', 'Fundamentals'], ['Wed', '6:00 PM', 'Fundamentals'], ['Wed', '7:15 PM', 'Advanced Gi'],
      ['Thu', '12:00 PM', 'No-Gi'], ['Thu', '6:00 PM', 'Fundamentals'], ['Thu', '7:15 PM', 'No-Gi'],
      ['Fri', '6:00 AM', 'Fundamentals'], ['Fri', '6:00 PM', 'Advanced Gi'],
      ['Sat', '10:00 AM', 'Open Mat'],
    ],
    plans: [
      { name: 'Unlimited', price: '$169', per: '/ month', note: 'Every class, every day, plus Saturday open mat.', cta: 'Start Free', top: true },
      { name: 'Two A Week', price: '$129', per: '/ month', note: 'Any two classes a week. Great for busy schedules.', cta: 'Start Free' },
      { name: '10 Class Pack', price: '$180', per: 'one time', note: 'Ten classes, good for 90 days. No contract.', cta: 'Buy A Pack' },
    ],
    trial: ['Any class, any level', 'Loaner gi if you need one', 'No card, no contract'],
  });
}
