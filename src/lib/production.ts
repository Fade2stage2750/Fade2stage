// The production on screen and the state whose incentive it uses. Fade2stage is built for any state with film
// incentives; Nevada is the first state with rules written in. Screens read the state from here instead of naming it.
// When more states are added, each production will carry its own state and that state's rules.
export const PRODUCTION = {
  name: 'Desert Bloom',
  city: 'Las Vegas',
  state: 'Nevada',
  code: 'NV',
  program: 'Nevada film tax credit',
  office: 'Film Nevada',
  rate: 15,
} as const;
