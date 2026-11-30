// Motivating line shown at the end of a game, based on the percentage scored

const MESSAGES: { min: number; lines: string[] }[] = [
  {
    min: 100,
    lines: ["Perfect score! You're a true quiz master! 🏆", "Flawless! Every single answer was right. 🌟"],
  },
  {
    min: 80,
    lines: ["Excellent work! You really know your stuff. 🚀", "Amazing! You're nearly at the top. Keep it up! 💪"],
  },
  {
    min: 60,
    lines: ["Good job! A little more practice and you'll ace it. 👏", "Nice work! You're on the right track. 📈"],
  },
  {
    min: 40,
    lines: ["Not bad! Every attempt makes you sharper. 💡", "Keep going! Practice turns effort into results. 🔥"],
  },
  {
    min: 0,
    lines: [
      "Every expert was once a beginner. Try again! 🌱",
      "Don't give up! Each quiz teaches you something new. 💪",
    ],
  },
];

export function getMotivation(percentage: number): string {
  const tier = MESSAGES.find((m) => percentage >= m.min) ?? MESSAGES[MESSAGES.length - 1];
  return tier.lines[Math.floor(Math.random() * tier.lines.length)];
}
