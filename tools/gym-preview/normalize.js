// Turns the visitor's form answers + Claude's copy fields into the one data shape every design reads.
// Facts (names, prices, times, address, coaches) only ever come from the form. Claude only writes copy.
const I = f => `img/${f}.jpg`;

const OFFERS = {
  free_class: { nav: 'Free Class', cta: 'Book A Free Class' },
  free_week: { nav: 'Free Week', cta: 'Start My Free Week' },
  day_pass: { nav: 'Day Pass', cta: 'Get A Day Pass' },
  free_intro: { nav: 'Free Intro', cta: 'Book My Intro' },
  free_ride: { nav: 'Free Ride', cta: 'Claim My Free Ride' },
};

// Stock photos per gym type, used for any slot the visitor did not upload.
const DESIGN_FOR = { martial_arts: 'dojo', strength: 'foundry', yoga: 'stillwater', cycling_hiit: 'pulse', open_gym: 'eastside' };
const TAGS = ['white', 'blue', 'purple', 'brown'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Stock photos per gym type (Unsplash), used for any slot the visitor did not upload.
const STOCK = {
  martial_arts: { hero: I('1688744251358-1a195a6a6e66'), a: I('1677170202299-d2edadfa76a1'), b: I('1688744249032-712f58613005'), c: I('1780476870650-5f5ef733c78e'), d: I('1599677099973-995395c04be1') },
  strength: { hero: I('1706029831405-619b27e3260c'), a: I('1521805492803-3b9c3792c278'), b: I('1597075958252-60fc09ec20c2'), c: I('1578762560042-46ad127c95ea'), d: I('1603077492579-39ff927823db') },
  yoga: { hero: I('1763403921315-f2ef8697199f'), a: I('1761035005546-62b8018b212a'), b: I('1761034114082-c2d63456a82a'), c: I('1651077920873-ac1be1b82290'), d: I('1761034114072-9ec9c3d2fbb2') },
  cycling_hiit: { hero: I('1784819482837-f6821e0c426b'), a: I('1784819482818-36e4b287d6dd'), b: I('1669322779651-5ca89652492e'), c: I('1760031670160-4da44e9596d0'), d: I('1770026136877-8ddf98cd6500') },
  open_gym: { hero: I('1723117418183-2422c62a5a75'), a: I('1649789248266-ef1c7f744f6f'), b: I('1638805981949-362f5964521e'), c: I('1633394782240-f81aba3f850d'), d: I('1669989179336-b2234d2878df') },
};
const stockFor = type => STOCK[type] || STOCK.open_gym;

module.exports = function normalize(input, copy, opts = {}) {
  const o = OFFERS[input.offer] || OFFERS.free_class;
  const stock = stockFor(input.type);
  const photos = Object.assign({}, stock, input.photos || {});
  const progPhotos = [photos.a, photos.b, photos.c, photos.d];
  const programs = input.programs.map((p, i) => ({
    name: p.name,
    level: p.level || 'All levels',
    blurb: (copy.programs[i] || {}).blurb || '',
    intensity: Math.max(1, Math.min(5, (copy.programs[i] || {}).intensity || 3)),
    tag: TAGS[i % TAGS.length],
    photo: (p.photo) || progPhotos[i % progPhotos.length],
  }));
  const plans = (input.plans || []).map((p, i, all) => ({
    name: p.name, price: p.price, per: p.per || '/ month',
    items: p.items && p.items.length ? p.items : [(copy.plans && copy.plans[i] && copy.plans[i].note) || ''],
    note: (copy.plans && copy.plans[i] && copy.plans[i].note) || '',
    cta: /pack|drop|pass/i.test(p.name) ? 'Buy Now' : (input.offer === 'day_pass' ? 'Join Now' : 'Start Free'),
    top: all.length > 1 && i === (p.top !== undefined ? i : 0) && (p.top || (i === 0 && !all.some(x => x.top))),
    main: false,
  }));
  plans.forEach(p => (p.main = p.top));
  const coaches = (input.coaches || []).filter(c => c.photo);
  const day = opts.today || DAYS[new Date().getDay()];
  const used = new Set(input.schedule.map(r => r[0]));
  const today = used.has(day) ? day : input.schedule[0][0];
  return {
    design: input.design || DESIGN_FOR[input.type] || 'eastside',
    name: input.name, short: input.short || input.name.split(' ')[0], type: input.typeLabel || input.type, city: input.city,
    address: input.address, phone: input.phone, hours: input.hours,
    hero: copy.hero, photos, programs, schedule: input.schedule, plans, coaches,
    offer: { h: copy.offer.h, p: copy.offer.p, cta: o.cta }, navCta: o.nav,
    trial: copy.trial || [], coachNote: copy.coachNote || '', faq: copy.faq, today,
    has: { coaches: coaches.length > 0, plans: plans.length > 0 },
  };
};
module.exports.OFFERS = OFFERS;
module.exports.DESIGN_FOR = DESIGN_FOR;
module.exports.STOCK = STOCK;
