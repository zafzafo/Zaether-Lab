// Comprehensive Earth Species Archive (Living & Extinct)
export const SPECIES_DB = [
  // Mammals
  {
    id: 'african-lion', name: 'African Lion', scientific: 'Panthera leo', taxon: 'mammal', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Savanna',
    stats: { strength: 86, speed: 78, intelligence: 68, armor: 42, agility: 80, size: 75 },
    traits: ['Apex Pack Hunter', 'Retractable Claws', 'Mane', 'Territorial Roar'],
    color: 0xd4a359, accent: 0x7c4d1e, limbs: 4, wings: false, tail: true, horns: false, fins: false
  },
  {
    id: 'gray-wolf', name: 'Gray Wolf', scientific: 'Canis lupus', taxon: 'mammal', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Forest / Tundra',
    stats: { strength: 64, speed: 76, intelligence: 78, armor: 34, agility: 79, size: 55 },
    traits: ['Pack Coordination', 'Endurance Runner', 'Acute Olfaction'],
    color: 0x8b95a5, accent: 0x3b4252, limbs: 4, wings: false, tail: true, horns: false, fins: false
  },
  {
    id: 'african-elephant', name: 'African Elephant', scientific: 'Loxodonta africana', taxon: 'mammal', extinct: false,
    era: 'Holocene (Present)', diet: 'Herbivore', habitat: 'Savanna',
    stats: { strength: 98, speed: 42, intelligence: 88, armor: 82, agility: 30, size: 96 },
    traits: ['Prehensile Trunk', 'Ivory Tusks', 'Matriarchal Memory', 'Seismic Communication'],
    color: 0x6b7280, accent: 0xe5e7eb, limbs: 4, wings: false, tail: true, horns: true, fins: false
  },
  {
    id: 'cheetah', name: 'Cheetah', scientific: 'Acinonyx jubatus', taxon: 'mammal', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Savanna',
    stats: { strength: 52, speed: 99, intelligence: 64, armor: 22, agility: 96, size: 52 },
    traits: ['120 km/h Sprint', 'Flexible Spine', 'Rudder Tail'],
    color: 0xeab308, accent: 0x1f2937, limbs: 4, wings: false, tail: true, horns: false, fins: false
  },
  {
    id: 'orca', name: 'Orca (Killer Whale)', scientific: 'Orcinus orca', taxon: 'marine', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Ocean',
    stats: { strength: 92, speed: 84, intelligence: 95, armor: 60, agility: 82, size: 92 },
    traits: ['Echolocation', 'Pod Strategy', 'Apex Marine Predator'],
    color: 0x111827, accent: 0xf9fafb, limbs: 0, wings: false, tail: true, horns: false, fins: true
  },
  {
    id: 'woolly-mammoth', name: 'Woolly Mammoth', scientific: 'Mammuthus primigenius', taxon: 'mammal', extinct: true,
    era: 'Pleistocene (Extinct)', diet: 'Herbivore', habitat: 'Cryo-Tundra',
    stats: { strength: 97, speed: 38, intelligence: 84, armor: 85, agility: 26, size: 95 },
    traits: ['Sub-Zero Insulation', 'Curved Tusks', 'Fat Reserve Dome'],
    color: 0x78350f, accent: 0xfef3c7, limbs: 4, wings: false, tail: true, horns: true, fins: false
  },
  {
    id: 'smilodon', name: 'Saber-Toothed Tiger', scientific: 'Smilodon fatalis', taxon: 'mammal', extinct: true,
    era: 'Pleistocene (Extinct)', diet: 'Carnivore', habitat: 'Savanna / Forest',
    stats: { strength: 88, speed: 74, intelligence: 66, armor: 46, agility: 76, size: 74 },
    traits: ['28cm Saber Canines', 'Ambush Grappler', 'Muscular Forelimbs'],
    color: 0xc28538, accent: 0x451a03, limbs: 4, wings: false, tail: true, horns: false, fins: false
  },

  // Reptiles & Dinosaurs
  {
    id: 't-rex', name: 'Tyrannosaurus Rex', scientific: 'Tyrannosaurus rex', taxon: 'reptile', extinct: true,
    era: 'Late Cretaceous (Extinct)', diet: 'Carnivore', habitat: 'Prehistoric Floodplain',
    stats: { strength: 99, speed: 56, intelligence: 62, armor: 74, agility: 45, size: 98 },
    traits: ['Crushing Bite (57,000 N)', 'Binocular Vision', 'Bipedal Apex'],
    color: 0x3f6212, accent: 0xa3e635, limbs: 2, wings: false, tail: true, horns: false, fins: false
  },
  {
    id: 'velociraptor', name: 'Velociraptor', scientific: 'Velociraptor mongoliensis', taxon: 'reptile', extinct: true,
    era: 'Late Cretaceous (Extinct)', diet: 'Carnivore', habitat: 'Arid / Desert',
    stats: { strength: 48, speed: 88, intelligence: 82, armor: 30, agility: 92, size: 35 },
    traits: ['Sickle Claw', 'Feathered Insulation', 'Pack Ambush'],
    color: 0x9a3412, accent: 0xfdba74, limbs: 2, wings: false, tail: true, horns: false, fins: false
  },
  {
    id: 'triceratops', name: 'Triceratops', scientific: 'Triceratops horridus', taxon: 'reptile', extinct: true,
    era: 'Late Cretaceous (Extinct)', diet: 'Herbivore', habitat: 'Prehistoric Plains',
    stats: { strength: 92, speed: 46, intelligence: 48, armor: 95, agility: 32, size: 90 },
    traits: ['Tri-Horn Defense', 'Bone Frill Shield', 'Charging Momentum'],
    color: 0x4d7c0f, accent: 0xd9f99d, limbs: 4, wings: false, tail: true, horns: true, fins: false
  },
  {
    id: 'komodo-dragon', name: 'Komodo Dragon', scientific: 'Varanus komodoensis', taxon: 'reptile', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Tropical Island',
    stats: { strength: 72, speed: 52, intelligence: 58, armor: 68, agility: 54, size: 62 },
    traits: ['Venomous Bite', 'Forked Chemoreceptor', 'Armored Scales'],
    color: 0x57534e, accent: 0xa8a29e, limbs: 4, wings: false, tail: true, horns: false, fins: false
  },
  {
    id: 'saltwater-croc', name: 'Saltwater Crocodile', scientific: 'Crocodylus porosus', taxon: 'reptile', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Estuary / Swamp',
    stats: { strength: 91, speed: 48, intelligence: 52, armor: 88, agility: 40, size: 84 },
    traits: ['Death Roll', 'Osteoderm Armor', 'Amphibious Ambush'],
    color: 0x365314, accent: 0x84cc16, limbs: 4, wings: false, tail: true, horns: false, fins: false
  },

  // Avians
  {
    id: 'peregrine-falcon', name: 'Peregrine Falcon', scientific: 'Falco peregrinus', taxon: 'avian', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Cliffs / Sky',
    stats: { strength: 36, speed: 100, intelligence: 76, armor: 18, agility: 99, size: 22 },
    traits: ['389 km/h Dive', 'Telescopic Vision', 'Aerodynamic Wings'],
    color: 0x334155, accent: 0xf8fafc, limbs: 2, wings: true, tail: true, horns: false, fins: false
  },
  {
    id: 'harpy-eagle', name: 'Harpy Eagle', scientific: 'Harpia harpyja', taxon: 'avian', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Rainforest Canopy',
    stats: { strength: 62, speed: 82, intelligence: 78, armor: 28, agility: 88, size: 40 },
    traits: ['13cm Talons', 'Canopy Maneuverability', 'Crested Crown'],
    color: 0x1e293b, accent: 0xe2e8f0, limbs: 2, wings: true, tail: true, horns: false, fins: false
  },
  {
    id: 'quetzalcoatlus', name: 'Quetzalcoatlus', scientific: 'Quetzalcoatlus northropi', taxon: 'avian', extinct: true,
    era: 'Late Cretaceous (Extinct)', diet: 'Carnivore', habitat: 'Prehistoric Skies',
    stats: { strength: 74, speed: 86, intelligence: 60, armor: 35, agility: 75, size: 88 },
    traits: ['10m Wingspan', 'Spear Beak', 'Thermal Soaring'],
    color: 0x7c2d12, accent: 0xfde047, limbs: 2, wings: true, tail: false, horns: true, fins: false
  },

  // Marine
  {
    id: 'great-white', name: 'Great White Shark', scientific: 'Carcharodon carcharias', taxon: 'marine', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Ocean',
    stats: { strength: 90, speed: 82, intelligence: 60, armor: 55, agility: 78, size: 86 },
    traits: ['Electroreception', 'Serrated Tooth Rows', 'Hydrodynamic Torpedo'],
    color: 0x475569, accent: 0xf1f5f9, limbs: 0, wings: false, tail: true, horns: false, fins: true
  },
  {
    id: 'megalodon', name: 'Megalodon', scientific: 'Otodus megalodon', taxon: 'marine', extinct: true,
    era: 'Miocene–Pliocene (Extinct)', diet: 'Carnivore', habitat: 'Deep Ocean',
    stats: { strength: 100, speed: 78, intelligence: 58, armor: 76, agility: 64, size: 100 },
    traits: ['18m Leviathan', '180,000 N Bite', 'Abyssal Endurance'],
    color: 0x1e3a5f, accent: 0x94a3b8, limbs: 0, wings: false, tail: true, horns: false, fins: true
  },
  {
    id: 'giant-octopus', name: 'Giant Pacific Octopus', scientific: 'Enteroctopus dofleini', taxon: 'marine', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Ocean',
    stats: { strength: 68, speed: 58, intelligence: 96, armor: 20, agility: 94, size: 54 },
    traits: ['8 Prehensile Arms', 'Active Camouflage', 'Distributed Neural Net'],
    color: 0xb91c1c, accent: 0xfca5a5, limbs: 8, wings: false, tail: false, horns: false, fins: false
  },

  // Arthropods
  {
    id: 'emperor-scorpion', name: 'Emperor Scorpion', scientific: 'Pandinus imperator', taxon: 'arthropod', extinct: false,
    era: 'Holocene (Present)', diet: 'Carnivore', habitat: 'Rainforest Floor',
    stats: { strength: 58, speed: 44, intelligence: 32, armor: 90, agility: 60, size: 18 },
    traits: ['Chitin Exoskeleton', 'Venomous Stinger', 'UV Fluorescence'],
    color: 0x090d16, accent: 0x00f0ff, limbs: 8, wings: false, tail: true, horns: false, fins: false
  },
  {
    id: 'arthropleura', name: 'Arthropleura', scientific: 'Arthropleura armata', taxon: 'arthropod', extinct: true,
    era: 'Carboniferous (Extinct)', diet: 'Herbivore', habitat: 'Coal Swamp',
    stats: { strength: 76, speed: 48, intelligence: 28, armor: 94, agility: 52, size: 78 },
    traits: ['2.5m Segmented Armor', '30+ Limb Pairs', 'Oxygen-Rich Titan'],
    color: 0x3f2e21, accent: 0xd97706, limbs: 12, wings: false, tail: false, horns: false, fins: false
  }
];
