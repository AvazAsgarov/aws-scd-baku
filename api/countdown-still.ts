// The countdown without the clock, for people who asked their device for less motion. The README chooses it with
// <picture>, because browsers do not pass that wish on to a picture.
import { answer } from './countdown.ts';

export default { fetch: (request: Request): Response => answer(request, true) };
