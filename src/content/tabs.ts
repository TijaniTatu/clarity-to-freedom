export const tabs = {
  home: {
    label: 'Home',
    title: 'What should I do next?',
    empty: {
      title: 'Your next step will appear here',
      body: 'Once your income and costs are in, Home shows where you stand and the one thing worth doing next.',
    },
    runway: 'Your runway',
    noEssentialCosts: 'No essential costs recorded',
    freedomNumber: 'Your freedom number',
  },
  month: {
    label: 'Month',
    title: 'Is my money going where I decided?',
    segments: { plan: 'Plan', actual: 'Actual', trends: 'Trends' },
    empty: {
      plan: {
        title: 'No plan yet',
        body: 'Your plan covers four areas: essentials, long-term investing, short-term goals and lifestyle.',
      },
      actual: {
        title: 'Nothing to compare yet',
        body: 'Your M-Pesa and bank statements will show what really happened, so you do not have to type it in.',
      },
      trends: {
        title: 'Trends need a little time',
        body: 'After two or more months, you will see what is changing and what is steady.',
      },
    },
  },
  wealth: {
    label: 'Wealth',
    title: 'What do I own, owe and need to protect?',
    netWorth: 'Your net worth',
    empty: {
      title: 'Nothing recorded yet',
      body: 'Savings, investments, property and debts will each have one place here.',
    },
  },
  freedom: {
    label: 'Freedom',
    title: 'When can work become optional?',
    freedomNumber: 'Your freedom number',
    empty: {
      title: 'Your path starts with two answers',
      body: 'Your freedom age is when you would like work to be optional. The freedom number is the money that could support you from then on.',
    },
  },
};

export const profile = {
  title: 'Profile',
  privacyTitle: 'Private by design',
  comingTitle: 'Still to come',
  comingBody: 'Assumptions, report, backup and security settings will be here.',
};
