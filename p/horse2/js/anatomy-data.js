// anatomy-data.js — anatomical descriptions shown in the inspection card.
export const ANATOMY = {
  head: {
    name: 'Head',
    desc: 'The equine skull is elongated by a long nasal bone and deep jaw. '
        + 'Eyes sit high and lateral, nearly two-thirds of the way back, giving '
        + 'a wide field of view. The muzzle carries large comma-shaped nostrils '
        + 'and mobile lips for selecting forage.',
    func: 'Houses the sensory organs (vision ~350°, hearing, smell), '
        + 'houses the upper airway beginning at the nostrils, and holds ~40 lb '
        + 'of head weight balanced by the nuchal ligament at the poll.',
  },
  neck: {
    name: 'Neck',
    desc: 'The cervical spine curves from between the shoulder blades to the '
        + 'poll. The top line is the crest, reinforced by the nuchal ligament '
        + 'and covered by the mane; the underside forms the throatlatch.',
    func: 'Acts as a counterbalance lever for the head and a dynamic damper '
        + 'for locomotion. Lowering and raising it shifts the center of mass, '
        + 'changing collection and balance.',
  },
  torso: {
    name: 'Torso (barrel)',
    desc: 'The trunk contains the rib cage (18 pairs of ribs), the withers '
        + 'formed by the long dorsal spinous processes, the loin, croup, and '
        + 'the abdomen. Depth at the girth is roughly half the height at the '
        + 'withers, giving the "heart girth" its volume.',
    func: 'Encloses heart, lungs, and digestion. The spring of the rib cage '
        + 'and the muscular sling connecting it to the forelimbs absorb '
        + 'landing forces during movement.',
  },
  shoulder: {
    name: 'Shoulder',
    desc: 'The scapula (shoulder blade) is a flat bone held against the rib '
        + 'cage purely by muscle — there is no bony joint. Sloped roughly '
        + '45–55° in athletic horses, it ends in the humerus at the '
        + 'point of shoulder.',
    func: 'The muscular sling lets the forelimb swing, extend, and absorb '
        + 'shock. A longer, well-sloped scapula increases stride length.',
  },
  forelegs: {
    name: 'Forelegs',
    desc: 'Below the shoulder: upper arm (humerus), forearm (radius/ulna), '
        + 'knee (carpus — 7-8 small bones bending FORWARD only), cannon '
        + '(third metacarpal with splint bones), and fetlock.',
    func: 'Carries ~60% of body weight. The stay apparatus — a network of '
        + 'ligaments and tendons locking the knee and fetlock — lets the '
        + 'horse stand with minimal muscular effort.',
  },
  hindlegs: {
    name: 'Hindlegs',
    desc: 'The femur angles forward to the stifle (patella, pointing forward), '
        + 'the gaskin angles back to the hock (tarsus — bending BACKWARD only, '
        + 'a hallmark of equine hindlimbs), then cannon and fetlock.',
    func: 'The engine of locomotion: converts hip and haunch muscles into '
        + 'forward thrust. The reciprocal apparatus makes stifle and hock flex '
        + 'and extend in fixed synchrony.',
  },
  hooves: {
    name: 'Hooves',
    desc: 'Each hoof is a keratin shell: wall (toe, quarters, heels), sole, '
        + 'frog (the V-shaped shock absorber touching the ground), and the '
        + 'coronary band where horn grows.',
    func: 'Pumps blood back up the leg with each step (the "secondary heart"), '
        + 'absorbs landing impact, and provides traction. The hoof grows ~6-9 '
        + 'mm a month and wears with use.',
  },
  mane: {
    name: 'Mane & forelock',
    desc: 'Coarse guard hairs rooted along the crest from the ears to the '
        + 'withers. In most domestic horses it falls to the right (off) side, '
        + 'often kept flattened by grooming.',
    func: 'Sheds rain away from the neck, shields against insects and sun, '
        + 'and in wild equines bristles as an agonistic display.',
  },
  tail: {
    name: 'Tail',
    desc: 'The dock — the bony continuation of the spine (coccygeal '
        + 'vertebrae) — carries long hair from the root to the ground in '
        + 'dense strands.',
    func: 'Fly swatter, balance rudder at speed, and a mood semaphore: '
        + 'clamped tight when tense, lifted and streaming when excited.',
  },
};
