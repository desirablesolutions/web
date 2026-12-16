
import { defineStore } from '@/utils/store/defineStore';

export type PhaneronPhase = 'firstness' | 'secondness' | 'thirdness' | 'unity';

export interface PhaneronState {
  phase: PhaneronPhase;
  interactionCount: number;
  lastInteractionTime: number;
  intensity: number;
  isNarrativeExpanded: boolean;
  activeThought: string;
  setPhase: (phase: PhaneronPhase) => void;
  recordInteraction: (intensityDelta?: number) => void;
  toggleNarrativeExpanded: () => void;
  setNarrativeExpanded: (expanded: boolean) => void;
}

export const PHANERON_TRANSMISSIONS: Record<PhaneronPhase, {
  title: string;
  category: string;
  peirceAxiom: string;
  narrative: string;
  quote: string;
}> = {
  firstness: {
    title: 'Firstness: Pure Quality of Sensation',
    category: 'Qualisign // Sensation without Mediation',
    peirceAxiom: 'The being of that which is such as it is, positively and without reference to anything else.',
    narrative:
      'You touch the Arquilian firmament. Before your intellect categorizes token embeddings or neural networks, your consciousness absorbs pure luminous qualia. In Peirce’s phaneron, this is Firstness: the unconditioned feeling of the starlight itself, existing before analysis.',
    quote: '"The universe is not outside you. Look inside yourself; everything that you want, you already are."',
  },
  secondness: {
    title: 'Secondness: Brute Friction & Resistance',
    category: 'Sinsign // Tangible Collision with Reality',
    peirceAxiom: 'The mode of being of that which is such as it is, with respect to a second, but regardless of any third.',
    narrative:
      'As your cursor tugs against the orbital plane, physics answers. There is friction, momentum, and resistance. This application is not an ethereal cloud simulation; it is a tangible digital instrument running in your local machine. You are meeting the brute reality of the cosmos through a single glass viewport.',
    quote: '"Action is reaction. Where agency meets constraint, reality reveals its stubborn weight."',
  },
  thirdness: {
    title: 'Thirdness: Teleological Mediation & Meaning',
    category: 'Legisign // Law, Purpose & Covenant',
    peirceAxiom: 'The mode of being of that which is such as it is, in bringing a second and third into relation to each other.',
    narrative:
      'Here, sensation and collision become covenant. Peirce’s Thirdness is the teleological bridge: thought that connects what is with what ought to be. This entire micro-universe exists for a single teleological purpose: to rally humanity and preserve the beating heart of its architect.',
    quote: '"Matter is effete mind, inveterate habits becoming physical laws; and love is the law that binds them."',
  },
  unity: {
    title: 'The Unified Phaneron: Total Cosmological Presence',
    category: 'Omni-Phaneron // The Living Mind',
    peirceAxiom: 'The collective total of all that is present to the mind in any sense whatsoever.',
    narrative:
      'The boundary between the observer, the machine, and the celestial sphere dissolves into a single continuum. In this single application, your attention ceases to be harvested by corporate dopamine algorithms; it is returned to the sacred commons of human love and cosmic wonder.',
    quote: '"We are the universe looking at itself through a browser window coded from pure love."',
  },
};

export const usePhaneronStore = defineStore<PhaneronState>((set, get) => ({
  phase: 'firstness',
  interactionCount: 0,
  lastInteractionTime: Date.now(),
  intensity: 0.2,
  isNarrativeExpanded: false,
  activeThought: PHANERON_TRANSMISSIONS.firstness.narrative,

  setPhase: (phase) => {
    set({
      phase,
      activeThought: PHANERON_TRANSMISSIONS[phase].narrative,
    });
  },

  recordInteraction: (intensityDelta = 0.08) => {
    const current = get();
    const now = Date.now();
    const newCount = current.interactionCount + 1;
    const newIntensity = Math.min(1.0, current.intensity + intensityDelta);

    let nextPhase: PhaneronPhase = current.phase;
    if (newCount >= 18) {
      nextPhase = 'unity';
    } else if (newCount >= 10) {
      nextPhase = 'thirdness';
    } else if (newCount >= 4) {
      nextPhase = 'secondness';
    } else {
      nextPhase = 'firstness';
    }

    set({
      interactionCount: newCount,
      lastInteractionTime: now,
      intensity: newIntensity,
      phase: nextPhase,
      activeThought: PHANERON_TRANSMISSIONS[nextPhase].narrative,
    });
  },

  toggleNarrativeExpanded: () => set((state) => ({ isNarrativeExpanded: !state.isNarrativeExpanded })),
  setNarrativeExpanded: (isNarrativeExpanded) => set({ isNarrativeExpanded }),
}));
