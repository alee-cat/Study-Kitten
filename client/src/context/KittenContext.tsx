import { createContext, useContext, useState, ReactNode } from 'react';

const reactions = {
  idle: { emoji: '🐱', message: 'Ready to study!' },
  courseAdded: { emoji: '😸', message: 'New course!' },
  assignmentAdded: { emoji: '😺', message: "Let's get organized!" },
  taskCompleted: { emoji: '😻', message: 'Great job!' },
  timerStarted: { emoji: '😼', message: 'Time to focus!' },
  timerPaused: { emoji: '🐱', message: 'Take your time!' },
  sessionCompleted: { emoji: '😻', message: "I'm proud of you!" },
  breakStarted: { emoji: '😴', message: 'Time to rest!' },
  overdue: { emoji: '🙀', message: "Let's catch up!" },
};

type Reaction = keyof typeof reactions;

type KittenContextType = {
  kitten: (typeof reactions)[Reaction];
  reactTo: (reaction: Reaction) => void;
};

const KittenContext = createContext<KittenContextType>({
  kitten: reactions.idle,
  reactTo: () => {},
});

export function KittenProvider({ children }: { children: ReactNode }) {
  const [reaction, setReaction] = useState<Reaction>('idle');

  return (
    <KittenContext.Provider
      value={{
        kitten: reactions[reaction],
        reactTo: setReaction,
      }}
    >
      {children}
    </KittenContext.Provider>
  );
}

export function useKitten() {
  return useContext(KittenContext);
}