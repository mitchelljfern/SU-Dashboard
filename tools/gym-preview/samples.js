// 20 sample gyms: what a visitor would type into the form (input) + the copy fields Haiku would return (copy).
// Gyms are fictional. Copy was written to the same rules and limits as the prompt and is run through check().
const I = f => `img/${f}.jpg`;
const sch = s => s.split(';').map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(\w{3}) (\d{1,2}:\d{2} [AP]M) (.+)$/); return [m[1], m[2], m[3]]; });
const P = {
  mt: { hero: I('1758778933112-af9fde620101'), a: I('1758778932703-7bfaaf1c42cd'), b: I('1611824916173-508ca2931d4d'), c: I('1716307035615-1c6465a32ef2'), d: I('1716307046875-4c4ba2f43cab') },
  box: { hero: I('1636581563867-1ecab574858f'), a: I('1716307035615-1c6465a32ef2'), b: I('1716307046875-4c4ba2f43cab'), c: I('1611824916173-508ca2931d4d'), d: I('1758778932703-7bfaaf1c42cd') },
  pil: { hero: I('1717500251741-cdbc93342d5a'), a: I('1717500252179-2811af29e4f7'), b: I('1717500252709-05a73fc4f1da'), c: I('1717500251741-cdbc93342d5a') },
  str: { hero: I('1706029831405-619b27e3260c'), a: I('1521805492803-3b9c3792c278'), b: I('1597075958252-60fc09ec20c2'), c: I('1578762560042-46ad127c95ea'), d: I('1603077492579-39ff927823db') },
  yoga: { hero: I('1651077837628-52b3247550ae'), a: I('1761034114072-9ec9c3d2fbb2'), b: I('1761034114082-c2d63456a82a'), c: I('1761035005546-62b8018b212a') },
  gym: { hero: I('1775993167571-cd1ff4cadada'), a: I('1603077492579-39ff927823db'), b: I('1723117418183-2422c62a5a75'), c: I('1649789248266-ef1c7f744f6f'), d: I('1706029831405-619b27e3260c') },
};
const C = {
  ma: [I('1682545888368-587f56efd06e'), I('1585537884613-1a9bcd024983')],
  st: [I('1772450014622-1c209d012c2e'), I('1534368270820-9de3d8053204')],
  yo: [I('1626444232874-e72c020eeb0e'), I('1651077920873-ac1be1b82290')],
  cy: [I('1784819482818-36e4b287d6dd'), I('1669322779651-5ca89652492e')],
  gy: [I('1628935291759-bbaf33a66dc6'), I('1683889842937-bfd75dbc4a81')],
};
const wk = [['Mon to Fri', '6 AM to 9 PM'], ['Sat', '8 AM to 12 PM'], ['Sun', 'Closed']];

module.exports = [
  // ---------- DOJO ----------
  { id: 'tidewater', design: 'dojo', theme: 'dark', input: {
    name: 'Tidewater Jiu Jitsu', type: 'martial_arts', typeLabel: 'Jiu jitsu', city: 'Norfolk, VA', address: '418 Granby St, Norfolk, VA', phone: '(757) 555-0182',
    hours: wk, offer: 'free_class',
    programs: [{ name: 'Fundamentals', level: 'New to jiu jitsu' }, { name: 'Kids Jiu Jitsu', level: 'Ages 5 to 12' }, { name: 'No-Gi', level: 'All levels' }],
    schedule: sch('Mon 6:00 AM Fundamentals; Mon 5:00 PM Kids Jiu Jitsu; Mon 6:30 PM Fundamentals; Tue 12:00 PM No-Gi; Tue 6:30 PM No-Gi; Wed 5:00 PM Kids Jiu Jitsu; Wed 6:30 PM Fundamentals; Thu 6:30 PM No-Gi; Fri 5:00 PM Kids Jiu Jitsu; Sat 10:00 AM Open Mat'),
    plans: [{ name: 'Unlimited', price: '$159', per: '/ month' }, { name: 'Kids', price: '$129', per: '/ month' }, { name: '10 Class Pack', price: '$170', per: 'one time' }],
    coaches: [{ name: 'Andre Silva', role: 'Head Coach, Black Belt', photo: C.ma[0] }, { name: 'Kim Tran', role: 'Kids Coach, Purple Belt', photo: C.ma[1] }] },
    copy: { hero: { h: 'Learn to roll in Norfolk.', p: 'Friendly jiu jitsu for adults and kids in Norfolk, with beginners welcome in every class.' },
      programs: [{ blurb: 'Start here. Escapes, guards, and takedowns, step by step.', intensity: 2 }, { blurb: 'Focus, confidence, and fun for ages 5 to 12.', intensity: 2 }, { blurb: 'Fast grappling in shorts and a rash guard.', intensity: 4 }],
      plans: [{ note: 'Every adult class plus Saturday open mat.' }, { note: 'All kids classes, all week.' }, { note: 'For busy weeks and drop-in visitors.' }],
      offer: { h: 'Your first class is free.', p: 'Pick any class, bring water, and we will lend you a gi.' },
      trial: ['Any class, any level', 'Loaner gi if you need one', 'No contract to sign'], coachNote: 'Every class is run by a black or purple belt.',
      faq: [['Do I need to be in shape?', 'No. You get in shape by training. Fundamentals starts slow.'], ['What should I bring?', 'Water and comfortable clothes. We have loaner gis for your first class.'], ['Can my kid try a class?', 'Yes. Kids Jiu Jitsu is for ages 5 to 12, and the first class is free.'], ['How much is it?', 'Unlimited is $159 a month and Kids is $129 a month.']] } },

  { id: 'southside', design: 'dojo', theme: 'light', input: {
    name: 'Southside Muay Thai', type: 'martial_arts', typeLabel: 'Muay Thai', city: 'Chicago, IL', address: '2210 S Halsted St, Chicago, IL', phone: '(312) 555-0117',
    hours: [['Mon to Thu', '5 PM to 9 PM'], ['Sat', '10 AM to 1 PM']], offer: 'free_class', photos: P.mt,
    programs: [{ name: 'Muay Thai Basics', level: 'Beginners' }, { name: 'Fight Team', level: 'By invite' }],
    schedule: sch('Mon 6:00 PM Muay Thai Basics; Mon 7:30 PM Fight Team; Tue 6:00 PM Muay Thai Basics; Wed 6:00 PM Muay Thai Basics; Wed 7:30 PM Fight Team; Thu 6:00 PM Muay Thai Basics; Sat 10:00 AM Muay Thai Basics'),
    plans: [{ name: 'Unlimited', price: '$149', per: '/ month' }, { name: 'Two A Week', price: '$109', per: '/ month' }], coaches: [] },
    copy: { hero: { h: 'Kick harder. Stress less.', p: 'Muay Thai on the South Side of Chicago, taught from day one by coaches who fight.' },
      programs: [{ blurb: 'Stance, kicks, knees, and pad work for brand new students.', intensity: 3 }, { blurb: 'Hard rounds and fight prep for invited members.', intensity: 5 }],
      plans: [{ note: 'Come as often as you like.' }, { note: 'A steady start for busy schedules.' }],
      offer: { h: 'Try your first class free.', p: 'Wraps and gloves are on us. Just show up ten minutes early.' },
      trial: ['Gloves and wraps provided', 'Beginner friendly', 'No contract'], coachNote: 'Coaches hold the pads for every new student.',
      faq: [['Will I get hit in my first class?', 'No. Basics is pad and bag work only. Sparring is never required.'], ['What should I wear?', 'Shorts and a T-shirt. We train barefoot.'], ['Do I need gloves?', 'Not for your first class. We lend gloves and wraps.'], ['When can I start?', 'Any Basics class works. Monday 6:00 PM is a great first night.']] } },

  { id: 'northgate', design: 'dojo', theme: 'dark', input: {
    name: 'Northgate Kids Jiu Jitsu', type: 'martial_arts', typeLabel: 'Kids jiu jitsu', city: 'Spokane, WA', address: '7102 N Division St, Spokane, WA', phone: '(509) 555-0144',
    hours: [['Mon to Fri', '3 PM to 7 PM'], ['Sat', '9 AM to 11 AM']], offer: 'free_week',
    programs: [{ name: 'Little Grapplers', level: 'Ages 4 to 6' }, { name: 'Youth', level: 'Ages 7 to 12' }, { name: 'Teens', level: 'Ages 13 to 17' }, { name: 'Parent and Kid', level: 'Families' }],
    schedule: sch('Mon 4:00 PM Little Grapplers; Mon 5:00 PM Youth; Tue 5:00 PM Teens; Wed 4:00 PM Little Grapplers; Wed 5:00 PM Youth; Thu 5:00 PM Teens; Fri 4:30 PM Youth; Sat 9:30 AM Parent and Kid'),
    plans: [], coaches: [{ name: 'Rosa Medina', role: 'Head Coach, Black Belt', photo: C.ma[1] }] },
    copy: { hero: { h: 'Confident kids start here.', p: 'Jiu jitsu for kids and teens in north Spokane, with classes split by age.' },
      programs: [{ blurb: 'Games that build balance, listening, and focus.', intensity: 1 }, { blurb: 'Real technique, good habits, and safe partner drills.', intensity: 2 }, { blurb: 'Self defense and live rounds for teens.', intensity: 3 }, { blurb: 'Train side by side on Saturday mornings.', intensity: 1 }],
      plans: [], offer: { h: 'Your first week is free.', p: 'Bring your child to any class for a week and see how they like it.' },
      trial: ['Classes split by age', 'Parents can watch', 'No contract'], coachNote: 'Kids learn from a patient, experienced black belt.',
      faq: [['Is jiu jitsu safe for kids?', 'Yes. There is no striking, and kids train with partners their own size and age.'], ['Can I watch class?', 'Yes. Parents are welcome to watch from the side of the mat.'], ['What should my child wear?', 'A T-shirt and athletic shorts or pants for the first week.'], ['How much is a membership?', 'Call us at (509) 555-0144 and we will walk you through the options.']] } },

  { id: 'ironglove', design: 'dojo', theme: 'light', input: {
    name: 'Iron Glove Boxing', type: 'martial_arts', typeLabel: 'Boxing gym', city: 'Detroit, MI', address: '3300 Gratiot Ave, Detroit, MI', phone: '(313) 555-0160',
    hours: [['Mon to Fri', '6 AM to 8 PM'], ['Sat', '9 AM to 12 PM']], offer: 'free_class', photos: P.box,
    programs: [{ name: 'Boxing Basics', level: 'Beginners' }, { name: 'Bag Work', level: 'All levels' }, { name: 'Sparring', level: 'Coach approval' }],
    schedule: sch('Mon 6:00 AM Bag Work; Mon 6:00 PM Boxing Basics; Tue 6:00 PM Sparring; Wed 6:00 AM Bag Work; Wed 6:00 PM Boxing Basics; Thu 6:00 PM Sparring; Fri 6:00 PM Boxing Basics; Sat 9:30 AM Bag Work'),
    plans: [{ name: 'Unlimited', price: '$119', per: '/ month' }, { name: 'Mornings', price: '$79', per: '/ month' }, { name: 'Drop In', price: '$20', per: 'per class' }], coaches: [] },
    copy: { hero: { h: 'Learn to box right.', p: 'An old-school boxing gym on Gratiot Avenue in Detroit, open to brand new boxers.' },
      programs: [{ blurb: 'Stance, footwork, and clean punches from the ground up.', intensity: 3 }, { blurb: 'Rounds on the heavy bag. Great cardio, no partner needed.', intensity: 4 }, { blurb: 'Controlled sparring once a coach clears you.', intensity: 5 }],
      plans: [{ note: 'Every class, every day.' }, { note: 'For early risers who train before work.' }, { note: 'Pay as you go, no membership.' }],
      offer: { h: 'Your first class is free.', p: 'We lend gloves and wraps. Come in, meet the coaches, and hit the bag.' },
      trial: ['Gloves and wraps provided', 'No sparring required', 'No contract'], coachNote: 'A coach watches every round and fixes your form.',
      faq: [['Do I have to spar?', 'No. Sparring is optional and only after a coach clears you.'], ['I have never boxed. Is that OK?', 'Yes. Boxing Basics is built for first timers.'], ['What should I bring?', 'Water and athletic shoes. We have gloves and wraps to borrow.'], ['Can I just drop in?', 'Yes. A drop in is $20 per class.']] } },

  // ---------- FOUNDRY ----------
  { id: 'granite', design: 'foundry', theme: 'light', input: {
    name: 'Granite Barbell', type: 'strength', typeLabel: 'Strength gym', city: 'Denver, CO', address: '1450 W Colfax Ave, Denver, CO', phone: '(720) 555-0139',
    hours: [['Mon to Fri', '5 AM to 8 PM'], ['Sat', '8 AM to 12 PM']], offer: 'free_intro', photos: P.str,
    programs: [{ name: 'Barbell Class' }, { name: 'Conditioning' }, { name: 'Open Gym' }],
    schedule: sch('Mon 5:30 AM Barbell Class; Mon 12:00 PM Conditioning; Mon 6:00 PM Barbell Class; Tue 5:30 AM Conditioning; Tue 6:00 PM Barbell Class; Wed 5:30 AM Barbell Class; Wed 6:00 PM Conditioning; Thu 5:30 AM Barbell Class; Thu 6:00 PM Barbell Class; Fri 5:30 AM Conditioning; Sat 9:00 AM Open Gym'),
    coaches: [{ name: 'Jess Moreno', role: 'Head Coach', photo: C.st[0] }, { name: 'Andre Wells', role: 'Strength Coach', photo: C.st[1] }] },
    copy: { hero: { h: 'Get strong. Stay strong.', p: 'Small group barbell coaching in Denver for people who want to lift well for life.' },
      programs: [{ blurb: 'Squat, press, and deadlift with a coach on every rep.', intensity: 4 }, { blurb: 'Sleds, bikes, and carries to build your engine.', intensity: 4 }, { blurb: 'Your own plan, our racks, coaches nearby.', intensity: 2 }],
      plans: [], offer: { h: 'Book a free intro.', p: 'Meet a coach, learn the main lifts, and leave with a plan.' },
      trial: ['One on one with a coach', 'Learn the main lifts', 'No pressure'], coachNote: 'Every class is coached. Every lift is checked.',
      faq: [['I have never lifted. Can I join?', 'Yes. Everyone starts with a free intro so we can teach you the basics.'], ['How long is a class?', 'Ask your coach at your intro. Plans are built around your schedule.'], ['What should I wear?', 'Flat shoes and clothes you can squat in.'], ['When is the gym open?', 'Mon to Fri 5 AM to 8 PM, and Sat 8 AM to 12 PM.']] } },

  { id: 'redline', design: 'foundry', theme: 'dark', input: {
    name: 'Redline Strength Club', type: 'strength', typeLabel: 'Powerlifting gym', city: 'Tulsa, OK', address: '820 E 3rd St, Tulsa, OK', phone: '(918) 555-0125',
    hours: [['Every day', '5 AM to 10 PM']], offer: 'free_intro',
    programs: [{ name: 'Powerlifting' }, { name: 'Open Gym' }],
    schedule: sch('Mon 6:00 PM Powerlifting; Tue 6:00 AM Open Gym; Wed 6:00 PM Powerlifting; Thu 6:00 AM Open Gym; Fri 6:00 PM Powerlifting; Sat 9:00 AM Powerlifting'), coaches: [] },
    copy: { hero: { h: 'Built for heavy days.', p: 'A powerlifting club in downtown Tulsa with calibrated plates, real racks, and lifters who cheer.' },
      programs: [{ blurb: 'Squat, bench, and deadlift programs for every level.', intensity: 5 }, { blurb: 'Train on your own time, every day of the week.', intensity: 2 }],
      plans: [], offer: { h: 'Book your free intro.', p: 'Tour the club, test your lifts, and see if it fits.' },
      trial: ['Tour the club', 'Test your lifts', 'No contract'], coachNote: 'Lifters here spot each other and share cues.',
      faq: [['Do I have to compete?', 'No. Many members lift just to get stronger.'], ['Can beginners join?', 'Yes. Start with a free intro and we will show you around.'], ['When can I train?', 'Every day from 5 AM to 10 PM.'], ['What should I bring?', 'Flat shoes, water, and a belt if you have one.']] } },

  { id: 'hammerbell', design: 'foundry', theme: 'dark', input: {
    name: 'Hammer and Bell', type: 'strength', typeLabel: 'Functional fitness gym', city: 'Raleigh, NC', address: '600 Glenwood Ave, Raleigh, NC', phone: '(919) 555-0171',
    hours: [['Mon to Fri', '5 AM to 8 PM'], ['Sat', '7 AM to 11 AM']], offer: 'free_week', photos: { hero: P.str.b, a: P.str.c, b: P.str.a },
    programs: [{ name: 'Group Class' }, { name: 'Barbell Club' }, { name: 'Endurance' }, { name: 'Open Gym' }],
    schedule: sch('Mon 5:00 AM Group Class; Mon 6:00 PM Group Class; Tue 6:00 PM Barbell Club; Wed 5:00 AM Group Class; Wed 6:00 PM Endurance; Thu 6:00 PM Barbell Club; Fri 5:00 AM Group Class; Sat 8:00 AM Open Gym'),
    coaches: [{ name: 'Marcus Lee', role: 'Owner and Coach', photo: C.st[1] }, { name: 'Tara Quinn', role: 'Coach', photo: C.st[0] }] },
    copy: { hero: { h: 'Show up. We do the rest.', p: 'Coached group workouts in Glenwood South, Raleigh, scaled for every body.' },
      programs: [{ blurb: 'A full workout planned and coached for you.', intensity: 4 }, { blurb: 'Olympic lifts and strength work, step by step.', intensity: 4 }, { blurb: 'Rowing, running, and bike intervals.', intensity: 3 }, { blurb: 'Make up a workout or work on your goals.', intensity: 2 }],
      plans: [], offer: { h: 'Your first week is free.', p: 'Come to any class for a week. A coach will scale every workout for you.' },
      trial: ['Every workout scaled', 'Friendly 5 AM crew', 'No contract'], coachNote: 'Coaches scale every workout to where you are today.',
      faq: [['Am I fit enough to start?', 'Yes. Every workout is scaled to you.'], ['How early do classes start?', 'The first class is 5:00 AM on weekdays.'], ['What should I bring?', 'Water, training shoes, and a towel.'], ['Is there a contract?', 'Ask us at (919) 555-0171 and we will explain the options.']] } },

  { id: 'lakeshore', design: 'foundry', theme: 'light', input: {
    name: 'Lakeshore Boxing Club', type: 'martial_arts', typeLabel: 'Boxing gym', city: 'Cleveland, OH', address: '5500 Detroit Ave, Cleveland, OH', phone: '(216) 555-0148',
    hours: [['Mon to Fri', '6 AM to 9 PM'], ['Sat', '9 AM to 1 PM']], offer: 'free_class', photos: P.box,
    programs: [{ name: 'Boxing Fitness' }, { name: 'Technique' }, { name: 'Youth Boxing' }],
    schedule: sch('Mon 6:00 AM Boxing Fitness; Mon 6:00 PM Technique; Tue 4:30 PM Youth Boxing; Tue 6:00 PM Boxing Fitness; Wed 6:00 AM Boxing Fitness; Wed 6:00 PM Technique; Thu 4:30 PM Youth Boxing; Fri 6:00 PM Boxing Fitness; Sat 10:00 AM Technique'), coaches: [] },
    copy: { hero: { h: 'Hit the bag. Feel better.', p: 'A neighborhood boxing club in Detroit Shoreway, Cleveland, for adults and young boxers.' },
      programs: [{ blurb: 'Rounds of bag work and conditioning. No contact.', intensity: 4 }, { blurb: 'Footwork, defense, and combos with a coach.', intensity: 3 }, { blurb: 'Discipline and fitness for young boxers.', intensity: 2 }],
      plans: [], offer: { h: 'Your first class is free.', p: 'Borrow gloves and wraps and try any class this week.' },
      trial: ['No contact required', 'Gloves to borrow', 'All ages welcome'], coachNote: 'Coaches walk the floor and fix your form.',
      faq: [['Will I get hit?', 'No. Boxing Fitness and Technique are no contact.'], ['Do you train kids?', 'Yes. Youth Boxing meets Tuesday and Thursday at 4:30 PM.'], ['What should I bring?', 'Water and athletic shoes. Gloves and wraps are free to borrow.'], ['How much is it?', 'Call (216) 555-0148 and we will go over memberships.']] } },

  // ---------- STILLWATER ----------
  { id: 'juniper', design: 'stillwater', theme: 'light', input: {
    name: 'Juniper Yoga House', type: 'yoga', typeLabel: 'Yoga studio', city: 'Santa Fe, NM', address: '221 Galisteo St, Santa Fe, NM', phone: '(505) 555-0133',
    hours: [['Mon to Fri', '7 AM to 8 PM'], ['Sat and Sun', '8 AM to 12 PM']], offer: 'free_week', photos: P.yoga,
    programs: [{ name: 'Gentle Flow' }, { name: 'Vinyasa' }, { name: 'Restore' }],
    schedule: sch('Mon 7:00 AM Vinyasa; Mon 6:00 PM Gentle Flow; Tue 12:00 PM Vinyasa; Tue 6:00 PM Restore; Wed 7:00 AM Vinyasa; Wed 6:00 PM Gentle Flow; Thu 6:00 PM Restore; Fri 7:00 AM Vinyasa; Sat 9:00 AM Gentle Flow; Sun 9:00 AM Restore'),
    coaches: [{ name: 'Ana Ortega', role: 'Founder', photo: C.yo[0] }, { name: 'Leah Burke', role: 'Teacher', photo: C.yo[1] }] },
    copy: { hero: { h: 'Breathe a little easier.', p: 'A small, warm yoga studio off the Santa Fe Plaza, with classes for every body.' },
      programs: [{ blurb: 'Slow movement and lots of options. Great for day one.', intensity: 1 }, { blurb: 'Flowing classes that build heat and strength.', intensity: 3 }, { blurb: 'Supported poses that help you rest and reset.', intensity: 1 }],
      plans: [], offer: { h: 'Your first week is free.', p: 'Try as many classes as you like for seven days, on us.' },
      trial: ['Mats and props provided', 'Beginners welcome', 'No contract'], coachNote: 'Teachers offer options in every pose.',
      faq: [['I am new to yoga. Where do I start?', 'Gentle Flow. Teachers offer options for every pose.'], ['Do I need a mat?', 'No. Mats and props are free to use.'], ['When should I arrive?', 'About ten minutes early on your first day.'], ['Is there parking?', 'Call (505) 555-0133 and we will point you to the closest spot.']] } },

  { id: 'reform', design: 'stillwater', theme: 'light', input: {
    name: 'Reform Pilates Studio', type: 'yoga', typeLabel: 'Pilates studio', city: 'Scottsdale, AZ', address: '7014 E Camelback Rd, Scottsdale, AZ', phone: '(480) 555-0190',
    hours: [['Mon to Fri', '6 AM to 7 PM'], ['Sat', '8 AM to 11 AM']], offer: 'free_class', photos: P.pil,
    programs: [{ name: 'Reformer Basics' }, { name: 'Reformer Flow' }, { name: 'Mat Pilates' }],
    schedule: sch('Mon 6:00 AM Reformer Flow; Mon 5:30 PM Reformer Basics; Tue 9:00 AM Mat Pilates; Tue 5:30 PM Reformer Flow; Wed 6:00 AM Reformer Basics; Wed 5:30 PM Reformer Flow; Thu 9:00 AM Mat Pilates; Fri 6:00 AM Reformer Flow; Sat 9:00 AM Reformer Basics'), coaches: [] },
    copy: { hero: { h: 'Stronger from the core.', p: 'Small reformer classes in Scottsdale with a teacher who knows your name.' },
      programs: [{ blurb: 'Learn the reformer, the springs, and the basic moves.', intensity: 2 }, { blurb: 'A steady, full body flow for regulars.', intensity: 3 }, { blurb: 'Core work on the mat. No machine needed.', intensity: 2 }],
      plans: [], offer: { h: 'Try your first class free.', p: 'Start with Reformer Basics and learn the machine at your own pace.' },
      trial: ['Small classes', 'Beginner friendly', 'Grip socks to borrow'], coachNote: 'Teachers adjust springs and form for you.',
      faq: [['I have never done Pilates. Is that OK?', 'Yes. Reformer Basics is built for first timers.'], ['What should I wear?', 'Fitted workout clothes and grip socks. We have socks to borrow.'], ['How early should I arrive?', 'About ten minutes before your first class.'], ['What does it cost?', 'Call (480) 555-0190 for current class packs.']] } },

  { id: 'hotroom', design: 'stillwater', theme: 'dark', input: {
    name: 'Hot Room Yoga', type: 'yoga', typeLabel: 'Hot yoga studio', city: 'Minneapolis, MN', address: '2930 Lyndale Ave S, Minneapolis, MN', phone: '(612) 555-0158',
    hours: [['Mon to Fri', '6 AM to 9 PM'], ['Sat and Sun', '8 AM to 1 PM']], offer: 'free_week',
    programs: [{ name: 'Hot Flow' }, { name: 'Hot Yin' }],
    schedule: sch('Mon 6:00 AM Hot Flow; Mon 6:30 PM Hot Flow; Tue 6:30 PM Hot Yin; Wed 6:00 AM Hot Flow; Wed 6:30 PM Hot Flow; Thu 6:30 PM Hot Yin; Fri 6:00 AM Hot Flow; Sat 9:00 AM Hot Flow; Sun 10:00 AM Hot Yin'),
    coaches: [{ name: 'Nora Kim', role: 'Owner and Teacher', photo: C.yo[0] }] },
    copy: { hero: { h: 'Warm up from the inside.', p: 'Heated yoga in Lyn-Lake, Minneapolis, built for long winters and busy minds.' },
      programs: [{ blurb: 'A sweaty, steady flow in a heated room.', intensity: 4 }, { blurb: 'Long, quiet holds in the heat to loosen up.', intensity: 1 }],
      plans: [], offer: { h: 'Your first week is free.', p: 'Bring water and a towel, and try every class for a week.' },
      trial: ['Mats to borrow', 'Beginners welcome', 'Showers on site'], coachNote: 'Teachers keep the room safe and the pace kind.',
      faq: [['How hot is the room?', 'Warm enough to sweat. Ask a teacher if you have questions about heat.'], ['What should I bring?', 'A large towel, water, and light clothes.'], ['Is hot yoga OK for beginners?', 'Yes. Take breaks whenever you need them.'], ['When are classes?', 'Weekdays at 6:00 AM and evenings, plus weekend mornings.']] } },

  { id: 'cedar', design: 'stillwater', theme: 'dark', input: {
    name: 'Cedar Barre and Stretch', type: 'yoga', typeLabel: 'Barre studio', city: 'Portland, OR', address: '1220 SE Hawthorne Blvd, Portland, OR', phone: '(503) 555-0166',
    hours: [['Mon to Fri', '6 AM to 8 PM'], ['Sat', '8 AM to 12 PM']], offer: 'free_class', photos: { hero: P.pil.b, a: P.yoga.a, b: P.pil.a, c: P.yoga.c },
    programs: [{ name: 'Barre' }, { name: 'Barre Burn' }, { name: 'Stretch' }, { name: 'Prenatal' }],
    schedule: sch('Mon 6:00 AM Barre; Mon 5:30 PM Barre Burn; Tue 9:30 AM Prenatal; Tue 5:30 PM Stretch; Wed 6:00 AM Barre Burn; Wed 5:30 PM Barre; Thu 5:30 PM Stretch; Fri 6:00 AM Barre; Sat 9:00 AM Barre Burn'),
    coaches: [{ name: 'Maya Hart', role: 'Founder', photo: C.yo[1] }, { name: 'Jo Ellis', role: 'Teacher', photo: C.yo[0] }] },
    copy: { hero: { h: 'Small moves. Real results.', p: 'Barre and stretch classes on Hawthorne in Portland, with music you will want to hear.' },
      programs: [{ blurb: 'Low impact strength at the barre. Great first class.', intensity: 2 }, { blurb: 'Faster pace and more reps for regulars.', intensity: 4 }, { blurb: 'Slow, guided stretching to undo a long day.', intensity: 1 }, { blurb: 'Gentle strength for each stage of pregnancy.', intensity: 1 }],
      plans: [], offer: { h: 'Try your first class free.', p: 'Start with Barre. Grip socks are on us for your first visit.' },
      trial: ['Low impact', 'Grip socks provided', 'All levels'], coachNote: 'Teachers give you an easier option for every move.',
      faq: [['Do I need dance experience?', 'No. Barre is a workout, not a dance class.'], ['What should I wear?', 'Fitted workout clothes and grip socks.'], ['Is Prenatal safe for me?', 'Ask your doctor first, then tell your teacher how far along you are.'], ['How do I book?', 'Call (503) 555-0166 or stop by the studio.']] } },

  // ---------- PULSE ----------
  { id: 'spintheory', design: 'pulse', theme: 'light', input: {
    name: 'Spin Theory', type: 'cycling_hiit', typeLabel: 'Cycling studio', city: 'Nashville, TN', address: '1100 Division St, Nashville, TN', phone: '(615) 555-0121',
    hours: [['Mon to Fri', '5:30 AM to 8 PM'], ['Sat and Sun', '8 AM to 12 PM']], offer: 'free_ride',
    programs: [{ name: 'Rhythm Ride' }, { name: 'Climb' }, { name: 'Ride and Sculpt' }],
    schedule: sch('Mon 6:00 AM Rhythm Ride; Mon 5:30 PM Climb; Tue 6:00 AM Ride and Sculpt; Tue 5:30 PM Rhythm Ride; Wed 6:00 AM Climb; Wed 5:30 PM Rhythm Ride; Thu 5:30 PM Ride and Sculpt; Fri 6:00 AM Rhythm Ride; Sat 9:00 AM Climb; Sun 10:00 AM Rhythm Ride'),
    coaches: [{ name: 'Tia Brooks', role: 'Lead Instructor', photo: C.cy[0] }, { name: 'Cole Ward', role: 'Instructor', photo: C.cy[1] }] },
    copy: { hero: { h: 'Ride to the beat.', p: 'Dark room cycling in The Gulch, Nashville, with big playlists and bigger energy.' },
      programs: [{ blurb: 'Ride to the beat with sprints and climbs.', intensity: 3 }, { blurb: 'Heavy hills and long efforts to build leg strength.', intensity: 4 }, { blurb: 'Half ride, half light weights for arms and core.', intensity: 3 }],
      plans: [], offer: { h: 'Your first ride is free.', p: 'Shoes and water are on us. Get there ten minutes early to set up your bike.' },
      trial: ['Cycling shoes included', 'Bike set up for you', 'No contract'], coachNote: 'Every class has a coach on the mic.',
      faq: [['Do I need cycling shoes?', 'No. We have shoes in every size for your first ride.'], ['Is it OK to go slow?', 'Yes. You control your own resistance the whole time.'], ['When should I arrive?', 'Ten minutes early so we can set up your bike.'], ['When are rides?', 'Weekday mornings and evenings, plus weekend mornings.']] } },

  { id: 'ember', design: 'pulse', theme: 'dark', input: {
    name: 'Ember HIIT', type: 'cycling_hiit', typeLabel: 'HIIT studio', city: 'Charlotte, NC', address: '1820 South Blvd, Charlotte, NC', phone: '(704) 555-0186',
    hours: [['Mon to Fri', '5 AM to 8 PM'], ['Sat', '8 AM to 11 AM']], offer: 'free_class', photos: { hero: P.str.hero, a: P.str.c, b: P.str.b, c: P.str.a },
    programs: [{ name: 'Burn 45' }, { name: 'Strength 30' }, { name: 'Core 20' }],
    schedule: sch('Mon 5:30 AM Burn 45; Mon 12:00 PM Core 20; Mon 6:00 PM Strength 30; Tue 5:30 AM Strength 30; Tue 6:00 PM Burn 45; Wed 5:30 AM Burn 45; Wed 6:00 PM Core 20; Thu 6:00 PM Burn 45; Fri 5:30 AM Strength 30; Sat 9:00 AM Burn 45'), coaches: [] },
    copy: { hero: { h: 'Short. Hard. Done.', p: 'Quick, coached interval workouts in South End, Charlotte, that fit before work or after.' },
      programs: [{ blurb: 'Full body intervals that leave you breathing hard.', intensity: 5 }, { blurb: 'Dumbbells and kettlebells, in and out fast.', intensity: 3 }, { blurb: 'A quick core finisher you can fit into lunch.', intensity: 2 }],
      plans: [], offer: { h: 'Your first class is free.', p: 'Pick a time that works, and a coach will scale every move for you.' },
      trial: ['Every move scaled', 'Done in under an hour', 'No contract'], coachNote: 'Coaches scale every round so you can keep up.',
      faq: [['Is HIIT OK for beginners?', 'Yes. Coaches give you an easier version of every move.'], ['How long are classes?', 'Burn 45, Strength 30, and Core 20 are named for their minutes.'], ['What should I bring?', 'Water, a towel, and training shoes.'], ['When are classes?', 'Weekday mornings and evenings, plus Saturday at 9:00 AM.']] } },

  { id: 'tempo', design: 'pulse', theme: 'dark', input: {
    name: 'Tempo Row and Ride', type: 'cycling_hiit', typeLabel: 'Rowing and cycling studio', city: 'San Diego, CA', address: '3040 University Ave, San Diego, CA', phone: '(619) 555-0109',
    hours: [['Mon to Fri', '5:30 AM to 8 PM'], ['Sat and Sun', '8 AM to 12 PM']], offer: 'free_ride',
    programs: [{ name: 'Row' }, { name: 'Ride' }, { name: 'Row and Ride' }, { name: 'Stretch' }],
    schedule: sch('Mon 6:00 AM Row; Mon 5:30 PM Ride; Tue 6:00 AM Row and Ride; Tue 5:30 PM Stretch; Wed 6:00 AM Ride; Wed 5:30 PM Row; Thu 5:30 PM Row and Ride; Fri 6:00 AM Ride; Sat 9:00 AM Row and Ride; Sun 10:00 AM Stretch'),
    coaches: [{ name: 'Sam Ruiz', role: 'Head Coach', photo: C.cy[1] }, { name: 'Bri Chen', role: 'Coach', photo: C.cy[0] }] },
    copy: { hero: { h: 'Find your rhythm.', p: 'Rowing and cycling classes in North Park, San Diego, that are easy on joints and hard on excuses.' },
      programs: [{ blurb: 'Learn the stroke, then build power and pace.', intensity: 3 }, { blurb: 'Music driven rides with hills and sprints.', intensity: 3 }, { blurb: 'Switch between rower and bike every few minutes.', intensity: 4 }, { blurb: 'A slow class to loosen hips, back, and legs.', intensity: 1 }],
      plans: [], offer: { h: 'Your first ride is free.', p: 'Row or ride on us. A coach will show you the setup before class.' },
      trial: ['Low impact', 'Coach shows you setup', 'No contract'], coachNote: 'Coaches call every interval so you never get lost.',
      faq: [['I have never rowed. Is that OK?', 'Yes. Coaches teach the stroke at the start of every Row class.'], ['Is it hard on my knees?', 'Rowing and riding are low impact. Go at your own pace.'], ['What should I bring?', 'Water and a towel. Shoes for the bike are provided.'], ['When should I arrive?', 'Ten minutes early for your first class.']] } },

  { id: 'kickclub', design: 'pulse', theme: 'light', input: {
    name: 'Kick Club Cardio', type: 'cycling_hiit', typeLabel: 'Cardio kickboxing studio', city: 'Fresno, CA', address: '4720 N Blackstone Ave, Fresno, CA', phone: '(559) 555-0177',
    hours: [['Mon to Fri', '6 AM to 8 PM'], ['Sat', '8 AM to 11 AM']], offer: 'free_class', photos: { hero: P.mt.b, a: P.mt.a, b: P.mt.c, c: P.mt.hero },
    programs: [{ name: 'Kick Cardio' }, { name: 'Bag Blast' }],
    schedule: sch('Mon 6:00 AM Kick Cardio; Mon 6:00 PM Bag Blast; Tue 6:00 PM Kick Cardio; Wed 6:00 AM Bag Blast; Wed 6:00 PM Kick Cardio; Thu 6:00 PM Bag Blast; Fri 6:00 AM Kick Cardio; Sat 9:00 AM Bag Blast'), coaches: [] },
    copy: { hero: { h: 'Punch out the stress.', p: 'Cardio kickboxing on Blackstone in Fresno. Music up, gloves on, no fighting.' },
      programs: [{ blurb: 'Kicks and punches set to music for a full body sweat.', intensity: 4 }, { blurb: 'Rounds on the heavy bag with short rests.', intensity: 5 }],
      plans: [], offer: { h: 'Your first class is free.', p: 'We lend gloves. Just bring water and a towel.' },
      trial: ['Gloves provided', 'No sparring ever', 'No contract'], coachNote: 'Coaches show you every combo before each round.',
      faq: [['Will I spar with anyone?', 'No. Every class is bag and air work only.'], ['Do I need gloves?', 'No. We lend gloves for your first class.'], ['I am out of shape. Is that OK?', 'Yes. Go at your own pace and take breaks.'], ['When are classes?', 'Weekdays at 6:00 AM and 6:00 PM, plus Saturday at 9:00 AM.']] } },

  // ---------- EASTSIDE ----------
  { id: 'northside', design: 'eastside', theme: 'light', input: {
    name: 'Northside Fitness', type: 'open_gym', typeLabel: 'Gym', city: 'Omaha, NE', address: '7220 N 30th St, Omaha, NE', phone: '(402) 555-0153',
    hours: [['Every day', '24 hours']], offer: 'day_pass',
    programs: [{ name: 'Free Weights' }, { name: 'Group Classes' }, { name: 'Personal Training' }],
    schedule: sch('Mon 6:00 AM Group Classes; Mon 6:00 PM Group Classes; Tue 12:00 PM Group Classes; Wed 6:00 AM Group Classes; Wed 6:00 PM Group Classes; Thu 6:00 PM Group Classes; Sat 9:00 AM Group Classes'),
    plans: [{ name: 'Basic', price: '$25', per: '/ month', items: ['24 hour access', 'Weights and cardio'] }, { name: 'Plus', price: '$45', per: '/ month', items: ['Everything in Basic', 'All group classes'], top: true }, { name: 'Day Pass', price: '$10', per: 'per day', items: ['One day, full access'] }],
    coaches: [{ name: 'Rob Diaz', role: 'Manager', photo: C.gy[0] }, { name: 'Keisha Moore', role: 'Personal Trainer', photo: C.gy[1] }] },
    copy: { hero: { h: 'Open every hour.', p: 'Your 24 hour neighborhood gym in north Omaha, with weights, cardio, and classes.' },
      programs: [{ blurb: 'Racks, plates, and dumbbells, with room to train.', intensity: 3 }, { blurb: 'Coached classes in the morning and evening.', intensity: 3 }, { blurb: 'One on one help with a plan built for you.', intensity: 3 }],
      plans: [{ note: 'Train on your own, any hour.' }, { note: 'For members who love classes.' }, { note: 'Try the gym before you join.' }],
      offer: { h: 'Grab a day pass.', p: 'Come train for a day and see the gym for yourself.' },
      trial: ['Open 24 hours', 'Classes included on Plus', 'No contract'], coachNote: 'Staff will show you around on your first visit.',
      faq: [['Is it really open 24 hours?', 'Yes. Members can train any hour, every day.'], ['How much is a day pass?', 'A day pass is $10.'], ['Are classes included?', 'Group classes are included on Plus.'], ['Can I get a trainer?', 'Yes. Ask about Personal Training at the front desk.']] } },

  { id: 'valleyrec', design: 'eastside', theme: 'dark', input: {
    name: 'Valley Rec Gym', type: 'open_gym', typeLabel: 'Gym', city: 'Grand Junction, CO', address: '415 Main St, Grand Junction, CO', phone: '(970) 555-0112',
    hours: [['Mon to Fri', '5 AM to 10 PM'], ['Sat and Sun', '7 AM to 7 PM']], offer: 'day_pass', photos: P.gym,
    programs: [{ name: 'Weight Room' }, { name: 'Cardio Deck' }],
    schedule: sch('Mon 6:00 PM Weight Room; Wed 6:00 PM Weight Room; Sat 9:00 AM Cardio Deck'),
    plans: [{ name: 'Monthly', price: '$35', per: '/ month', items: ['Full access', 'Free parking'] }, { name: 'Day Pass', price: '$8', per: 'per day', items: ['One day, full access'] }], coaches: [] },
    copy: { hero: { h: 'Your gym on Main.', p: 'Weights, cardio, and plenty of space in downtown Grand Junction.' },
      programs: [{ blurb: 'Racks, benches, and dumbbells for every lift.', intensity: 3 }, { blurb: 'Treadmills, bikes, and rowers with a view.', intensity: 2 }],
      plans: [{ note: 'Full access, all week.' }, { note: 'Passing through or just curious.' }],
      offer: { h: 'Grab a day pass.', p: 'Train for the day and see if Valley Rec fits you.' },
      trial: ['Open early and late', 'Free parking', 'No contract'], coachNote: 'Staff can show you any machine you have not used.',
      faq: [['Do I need a membership to visit?', 'No. A day pass is $8.'], ['When are you open?', 'Mon to Fri 5 AM to 10 PM, and weekends 7 AM to 7 PM.'], ['Is there parking?', 'Yes. Monthly members get free parking.'], ['Can I cancel anytime?', 'Call (970) 555-0112 and we will walk you through it.']] } },

  { id: 'herstrength', design: 'eastside', theme: 'light', input: {
    name: 'Her Strength Gym', type: 'open_gym', typeLabel: 'Women only gym', city: 'Sacramento, CA', address: '2400 J St, Sacramento, CA', phone: '(916) 555-0128',
    hours: [['Mon to Fri', '5 AM to 9 PM'], ['Sat and Sun', '7 AM to 3 PM']], offer: 'free_week', photos: { hero: P.str.hero, a: P.gym.a, b: P.str.a, c: P.gym.hero, d: P.str.d },
    programs: [{ name: 'Strength Floor' }, { name: 'Small Group' }, { name: 'Lift Basics' }, { name: 'Mobility' }],
    schedule: sch('Mon 6:00 AM Small Group; Mon 6:00 PM Lift Basics; Tue 9:00 AM Mobility; Tue 6:00 PM Small Group; Wed 6:00 AM Small Group; Wed 6:00 PM Lift Basics; Thu 6:00 PM Mobility; Sat 9:00 AM Small Group'),
    plans: [{ name: 'Open Gym', price: '$39', per: '/ month', items: ['Full gym access', 'Lift Basics included'] }, { name: 'Classes', price: '$79', per: '/ month', items: ['Everything in Open Gym', 'Unlimited small group'], top: true }, { name: 'Coached', price: '$149', per: '/ month', items: ['Everything in Classes', 'Monthly coach check in'] }],
    coaches: [{ name: 'Dee Carter', role: 'Owner and Coach', photo: C.gy[1] }, { name: 'Mia Lopez', role: 'Coach', photo: C.st[0] }] },
    copy: { hero: { h: 'Lift with people who get it.', p: 'A strength gym for women in midtown Sacramento, with coaches and classes that meet you where you are.' },
      programs: [{ blurb: 'Racks and dumbbells in a calm, welcoming room.', intensity: 3 }, { blurb: 'Coached workouts with a small, friendly group.', intensity: 3 }, { blurb: 'Learn to squat, hinge, and press with good form.', intensity: 2 }, { blurb: 'Stretch and move better between lifting days.', intensity: 1 }],
      plans: [{ note: 'Train on your own schedule.' }, { note: 'For women who like a group.' }, { note: 'Extra coaching for bigger goals.' }],
      offer: { h: 'Your first week is free.', p: 'Try the floor and any class for seven days, no pressure.' },
      trial: ['Women only', 'Coaches on the floor', 'No contract'], coachNote: 'Coaches teach form first, then help you add weight.',
      faq: [['I have never lifted. Can I start?', 'Yes. Lift Basics is built for first timers.'], ['Is the gym women only?', 'Yes. Every member and coach is a woman.'], ['Which plan should I pick?', 'Most new members start with Classes at $79 a month.'], ['When are you open?', 'Mon to Fri 5 AM to 9 PM, and weekends 7 AM to 3 PM.']] } },

  { id: 'midtown', design: 'eastside', theme: 'dark', input: {
    name: 'Midtown Athletic Club', type: 'open_gym', typeLabel: 'Gym', city: 'Kansas City, MO', address: '3700 Main St, Kansas City, MO', phone: '(816) 555-0141',
    hours: [['Mon to Fri', '5 AM to 11 PM'], ['Sat and Sun', '7 AM to 8 PM']], offer: 'free_class',
    programs: [{ name: 'Gym Floor' }, { name: 'Cycle' }, { name: 'Yoga' }],
    schedule: sch('Mon 6:00 AM Cycle; Mon 6:30 PM Yoga; Tue 6:00 AM Cycle; Wed 6:30 PM Yoga; Thu 6:00 AM Cycle; Fri 6:30 PM Yoga; Sat 9:00 AM Cycle'), plans: [], coaches: [] },
    copy: { hero: { h: 'More than a gym floor.', p: 'Weights, cycling, and yoga under one roof in midtown Kansas City.' },
      programs: [{ blurb: 'Free weights, machines, and cardio with room to move.', intensity: 3 }, { blurb: 'Coached rides with music and steady climbs.', intensity: 3 }, { blurb: 'Stretch, breathe, and recover between workouts.', intensity: 1 }],
      plans: [], offer: { h: 'Try a class on us.', p: 'Pick a Cycle or Yoga class this week and come see the club.' },
      trial: ['Classes for every level', 'Open late', 'No contract'], coachNote: 'Instructors help you set up and pace yourself.',
      faq: [['Can I try a class first?', 'Yes. Your first class is free.'], ['When are you open?', 'Mon to Fri 5 AM to 11 PM, and weekends 7 AM to 8 PM.'], ['How much is a membership?', 'Call (816) 555-0141 and we will go over the options.'], ['Do I need to book classes?', 'Call ahead for Cycle so we can save you a bike.']] } },
];
