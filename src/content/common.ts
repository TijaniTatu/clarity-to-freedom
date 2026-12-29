import type { MissingInput } from '@/engine';

const inputNames: Record<MissingInput, string> = {
  income: 'your income',
  essentialCosts: 'your essential costs',
  assets: 'something you own or have saved',
  accessibleAssets: 'money you could reach within days',
  longTermAssets: 'money you have invested',
  freedomCosts: 'what freedom would cost each year',
  birthYear: 'your year of birth',
  freedomAge: 'your freedom age',
  protectionAnswers: 'more protection answers',
};

export const common = {
  notEnoughInformation: 'Not enough information yet',
  stillNeeded: (inputs: MissingInput[]) =>
    `Still needed: ${inputs.map((input) => inputNames[input]).join(', ')}.`,
  openProfile: 'Profile and settings',
  privacy: 'Your financial information stays on this phone unless you choose to share it.',
};
