/** Original game content. Values are intentionally kept outside the renderer. */
export const ROLES = {
  apothecary: {
    id: 'apothecary', name: 'Apothecary', subtitle: 'A little kindness. A little poison.',
    description: 'A travelling herbalist who knows which leaves mend a wound—and which end a fight.',
    skillName: 'Venom & Vigor',
    skillDescription: '2 AP · Strike for 3, apply 4 poison, and restore 4 health. Poison acts before enemies, then fades by 1 each turn.',
    tradeName: 'Brew a tonic', tradeDescription: 'Once a day: turn 2 Moonleaf into a valuable Sunbrew Tonic. Sell it, or carry it to restore 12 health.',
    color: '#66865a',
  },
  trailwarden: {
    id: 'trailwarden', name: 'Trailwarden', subtitle: 'Stand your ground. Bring everyone home.',
    description: 'An old forest guide with a steady shield and a knack for making a little go a long way.',
    skillName: 'Hold the Line',
    skillDescription: '2 AP · Shield-bash for 3, gain 10 guard, and counter for 3 whenever an enemy strikes into your guard this round.',
    tradeName: 'Bundle provisions', tradeDescription: 'Once a day: turn 2 Heartwood into Trail Provisions. Sell the bundle, or use it for 10 guard in battle.',
    color: '#b77947',
  },
  broker: {
    id: 'broker', name: 'Relic Broker', subtitle: 'Everything has a story. And a weak spot.',
    description: 'A sharp-eyed collector who finds hidden worth in forgotten things and openings in formidable foes.',
    skillName: 'Reveal Weakness',
    skillDescription: '2 AP · Deal 7 damage and mark the target. Your next attack against it deals 4 extra damage.',
    tradeName: 'Appraise a relic', tradeDescription: 'Once a day: uncover the story in 1 Old Relic, transforming it into a valuable Appraised Curio.',
    color: '#8a6aa2',
  },
};

export const GOODS = {
  herb: { id: 'herb', name: 'Moonleaf', description: 'A silver-veined herb. Carry it to restore 6 health, or sell it to the village healer.', category: 'herb', value: 9 },
  timber: { id: 'timber', name: 'Heartwood', description: 'Warm, fragrant timber prized by caravan makers and woodland guides.', category: 'supply', value: 12 },
  relic: { id: 'relic', name: 'Old Relic', description: 'A small piece of the old forest, waiting for someone to understand it.', category: 'relic', value: 19 },
  tonic: { id: 'tonic', name: 'Sunbrew Tonic', description: 'Two leaves, a patient hand, and a pocket of sunshine. Restores 12 health in battle.', category: 'herb', value: 27 },
  provisions: { id: 'provisions', name: 'Trail Provisions', description: 'A well-packed bundle for the long way home. Grants 10 guard in battle.', category: 'supply', value: 33 },
  treasure: { id: 'treasure', name: 'Appraised Curio', description: 'Its story is known at last. Collectors will pay handsomely for this little wonder.', category: 'relic', value: 34 },
};

export const GEAR = {
  thornblade: { id: 'thornblade', name: 'Thornsteel Blade', description: '+2 attack. A dependable edge for every trail.', slot: 'weapon', price: 32, effects: { attack: 2 } },
  emberwand: { id: 'emberwand', name: 'Emberwood Wand', description: '+1 attack. Strikes apply 1 poison; poison skills gain +2 strength.', slot: 'weapon', price: 32, effects: { attack: 1, poisonBonus: 2 } },
  fieldkit: { id: 'fieldkit', name: 'Wayfarer’s Kit', description: '+2 skill power, +2 healing. The right tool, within reach.', slot: 'tool', price: 28, effects: { skillPower: 2, healBonus: 2 } },
  wardshield: { id: 'wardshield', name: 'Oakward Shield', description: '+3 guard. The forest lends you its strength.', slot: 'tool', price: 28, effects: { guard: 3 } },
  sunstone: { id: 'sunstone', name: 'Sunstone Charm', description: '+6 maximum health. A little warmth beneath your coat.', slot: 'charm', price: 38, effects: { maxHp: 6 } },
  mooncharm: { id: 'mooncharm', name: 'Moonmoth Charm', description: '+1 attack, +2 skill power. Let the small things guide you.', slot: 'charm', price: 38, effects: { attack: 1, skillPower: 2 } },
};

export const BOONS = {
  briar: { id: 'briar', name: 'Briar’s Edge', description: '+2 attack for this expedition.', effects: { attack: 2 } },
  moss: { id: 'moss', name: 'Mossheart', description: '+5 maximum health; restore 5 health now. Lasts for this expedition.', effects: { maxHp: 5 } },
  amber: { id: 'amber', name: 'Amber Aegis', description: '+3 guard for this expedition.', effects: { guard: 3 } },
  dew: { id: 'dew', name: 'Morning Dew', description: '+4 healing from skills and supplies for this expedition.', effects: { healBonus: 4 } },
  venom: { id: 'venom', name: 'Nightbloom', description: '+3 poison strength. Attacks apply 1 poison, even without a poison skill.', effects: { poisonBonus: 3 } },
  star: { id: 'star', name: 'Falling Star', description: '+3 profession skill power for this expedition.', effects: { skillPower: 3 } },
};

export const ENEMIES = {
  thornling: { id: 'thornling', name: 'Thornling', description: 'A restless tangle of roots. It alternates a quick swipe with a thorny guard.', hp: 13, attack: 4 },
  mossboar: { id: 'mossboar', name: 'Mossback Boar', description: 'It lowers its head before a powerful charge. Prepare while it gathers speed.', hp: 18, attack: 8 },
  wisp: { id: 'wisp', name: 'Lantern Wisp', description: 'An impatient spark, flickering between small and larger bursts.', hp: 12, attack: 3 },
  guardian: { id: 'guardian', name: 'The Briar Guardian', description: 'The old forest’s keeper. Watch its roots, then strike between the heavy sweeps.', hp: 55, attack: 7 },
};

export const CUSTOMERS = {
  healer: { id: 'healer', name: 'Mira', title: 'Village healer', description: 'She knows every face in the village, and every remedy in the woods.', category: 'herb', request: 'The little ones have caught the autumn cough. Have you any Moonleaf or tonic?' },
  guard: { id: 'guard', name: 'Orin', title: 'Caravan warden', description: 'Always preparing for the next crossing, always forgetting his own lunch.', category: 'supply', request: 'We leave at first light. Good timber or trail provisions would see us through.' },
  collector: { id: 'collector', name: 'Jun', title: 'Collector of small wonders', description: 'To Jun, an old button can be a doorway into another century.', category: 'relic', request: 'Something old. Something with a story. What has the forest given up today?' },
};

export const PRICE_LEVELS = {
  bargain: { id: 'bargain', name: 'Bargain', label: 'Bargain', multiplier: 0.8, description: 'A generous price. Easy to accept.' },
  fair: { id: 'fair', name: 'Fair', label: 'Fair', multiplier: 1, description: 'A fair return for a day’s work.' },
  premium: { id: 'premium', name: 'Premium', label: 'Premium', multiplier: 1.4, description: 'Best for goods in demand or a generous customer.' },
};

const DEMANDS = [
  { category: 'herb', title: 'A little healing goes a long way', description: 'Mira needs Moonleaf and tonics. Herb goods attract premium buyers today.' },
  { category: 'supply', title: 'The caravans are setting out', description: 'Orin is stocking the road wagons. Heartwood and provisions are in demand.' },
  { category: 'relic', title: 'The collectors’ fair is in town', description: 'Jun has brought friends. Old relics and appraised curios can command a premium.' },
];

export function demandForDay(day) {
  return { ...DEMANDS[(Math.max(1, Math.floor(day)) - 1) % DEMANDS.length] };
}
