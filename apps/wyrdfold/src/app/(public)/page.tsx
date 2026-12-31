import type { Metadata } from 'next';
import Image from 'next/image';
import {
  BarChart3,
  FileText,
  ShieldCheck,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { Alert } from '@danieljoffe/shared-ui/Alert';
import { Card, CardContent } from '@danieljoffe/shared-ui/Card';
import { Heading } from '@danieljoffe/shared-ui/Heading';
import { Text } from '@danieljoffe/shared-ui/Text';
import LinkButton from '@/components/kit/LinkButton';
import WaitlistForm from './WaitlistForm';
import { deploymentMode } from '@/lib/deployment';
import { readSignupMode } from '@/lib/api/signupMode';
import { hostedServiceRetired, SOURCE_REPO_URL } from '@/lib/hostedService';

const HERO_SUBTITLE =
  'Job hunting has become a second job — endless boards, postings you miss, your resume rewritten for the 40th time. WyrdFold runs the search for you: relevant roles and ready-to-send, tailored applications, delivered while you get on with your life.';

export const metadata: Metadata = {
  title: 'WyrdFold — your job search, on autopilot',
  description:
    'WyrdFold runs your job search in the background: relevant roles surface automatically and turn into tailored, ready-to-send applications — every line traced to your real experience, never made up.',
  robots: { index: true, follow: true },
};

// This is a pure marketing page with no per-request data, so it would ideally
// be `force-static`. It can't be: the root layout reads `headers()` to source
// the per-request CSP nonce (see proxy.ts), which forces every route to render
// per request. A statically prerendered copy would bake its <script> tags with
// no nonce and `'strict-dynamic'` would block them, so this page renders
// dynamically like the rest of the app.

interface Capability {
  title: string;
  body: string;
  icon: LucideIcon;
}

// The payoff — "what you get" — shown just above the closing CTA so the page
// crescendos into the waitlist. The trust beat ("Nothing invented") is pulled
// out into its own section below; it's the differentiator, not just one feature.
const CAPABILITIES: Capability[] = [
  {
    title: 'Roles that actually fit',
    body: 'Every new posting is scored against your real experience and sorted by fit — down to the keyword. You see the strong matches, not another firehose to wade through.',
    icon: Target,
  },
  {
    title: 'Applications, already written',
    body: 'A strong match becomes a tailored resume draft in one click — editable, formatted to pass the resume scanners (ATS) employers use. Cover letters come from the same place.',
    icon: FileText,
  },
  {
    title: 'See where you stand',
    body: 'A clear view of your pipeline, the skills that keep coming up in roles you want, and where each application sits — so you always know the next move.',
    icon: BarChart3,
  },
];

// The trust differentiator, given its own section between the steps and the
// payoff so it lands as the reason to believe the rest.
const TRUST = {
  title: 'Nothing invented',
  body: 'Every line in a draft is traced back to something you actually did. The AI rephrases and reorders your experience for each role — it never makes up a job, a skill, or a number.',
  icon: ShieldCheck,
} as const;

const ATS_PROVIDERS = [
  'Greenhouse',
  'Lever',
  'Ashby',
  'Workday',
  'SmartRecruiters',
] as const;

interface Step {
  number: string;
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    number: '01',
    title: 'Tell us about your experience.',
    body: 'Upload your resume, talk it through, or both. WyrdFold turns it into one master profile you can edit — the single source everything else is built from.',
  },
  {
    number: '02',
    title: 'Say what you’re looking for.',
    body: 'Pick or describe the kind of role you want. WyrdFold learns what “a good fit” means for you from real job postings.',
  },
  {
    number: '03',
    title: 'The search runs in the background.',
    body: 'New postings are checked against your profile as they appear. The ones worth your time surface for review; the rest stay out of your way.',
  },
  {
    number: '04',
    title: 'Apply with one click.',
    body: 'Turn any match into a tailored resume drafted from your profile — formatted to clear resume scanners and ready to send. Cover letters, same one click.',
  },
];

export default async function WyrdfoldLandingPage() {
  // Phase 2 (deployment modes): self_host drops the waitlist funnel for a
  // direct sign-in CTA — a self-hosted instance has no waitlist. saas keeps
  // the hosted funnel. Phase 3 slice 5 adds the third state: open-saas
  // swaps the waitlist for a sign-up CTA once the operator flips signup.
  // A retired hosted service (see lib/hostedService) has no backend: the
  // waitlist and sign-in would both fail, so they give way to a notice, and
  // the signup-mode probe is skipped rather than fired at an API that's gone.
  const mode = deploymentMode();
  const retired = mode === 'saas' && hostedServiceRetired();
  const signupOpen =
    mode === 'saas' && !retired && (await readSignupMode()) === 'open';
  return (
    <div className='mx-auto w-full max-w-6xl px-4 md:px-6'>
      {/*
        Narrative arc, top to bottom, built to crescendo into the closing CTA:
          1. Hook            — the hero headline + the pain it answers
          2. Credibility     — the ATS strip (where it's already watching)
          3. How it works    — the four steps
          4. Trust           — "Nothing invented", the differentiator
          5. Payoff          — what you actually get
          6. Closing CTA     — the waitlist, with all the momentum behind it
        Vertical rhythm: every major section uses `py-16 md:py-24`; the ATS
        strip is a deliberately thinner divider band. Section intros use a
        single `mb-10 md:mb-14` heading gap so the spacing reads consistently.
      */}

      {/* 1. Hook */}
      <section className='py-16 md:py-24'>
        <div className='max-w-3xl'>
          <span className='inline-flex items-center rounded-full border border-brand-300/40 bg-brand-300/10 px-3 py-1 font-mono text-xs uppercase tracking-wider text-brand-950 dark:text-brand-300'>
            {retired
              ? 'No longer operating'
              : mode === 'saas'
                ? signupOpen
                  ? 'Signups are open'
                  : 'Now taking waitlist signups'
                : 'Self-hosted instance'}
          </span>
          <Heading
            variant='detail'
            as='h1'
            className='mt-6 text-balance text-text-primary'
          >
            The job search that runs while you don&apos;t.
          </Heading>
          <Text
            variant='subtitle'
            as='p'
            className='mt-6 text-text-secondary text-pretty'
          >
            {HERO_SUBTITLE}
          </Text>

          {/* closed-saas: primary CTA = waitlist, secondary = sign in
              (invited). open-saas: signup IS the CTA (the login flow
              creates accounts while the switch is open). self_host:
              sign-in IS the CTA — there is no waitlist. */}
          <div className='mt-8 flex flex-col gap-4'>
            {retired ? (
              <>
                <Text variant='body' as='p' className='text-text-secondary'>
                  WyrdFold has wound down and is no longer taking signups or
                  sign-ins. The full source is open on GitHub.
                </Text>
                <div>
                  <LinkButton
                    name='wyrdfold-hero-source'
                    href={SOURCE_REPO_URL}
                    variant='secondary'
                  >
                    View the source on GitHub
                  </LinkButton>
                </div>
              </>
            ) : mode === 'saas' && !signupOpen ? (
              <>
                <WaitlistForm />
                <Text variant='helper' as='p' className='text-text-tertiary'>
                  Already invited?{' '}
                  <LinkButton
                    name='wyrdfold-hero-sign-in'
                    href='/login'
                    variant='bare'
                    size='sm'
                    className='inline px-0 py-0 text-brand-700 underline underline-offset-4 dark:text-brand-300'
                  >
                    Sign in
                  </LinkButton>
                </Text>
              </>
            ) : (
              <div>
                <LinkButton name='wyrdfold-hero-sign-in' href='/login'>
                  {signupOpen ? 'Create your account' : 'Sign in'}
                </LinkButton>
              </div>
            )}
          </div>
        </div>

        {/* Hero screenshot — optimized via scripts/optimize-covers.ts. */}
        <div className='mt-12 md:mt-16 rounded-xl border border-border-secondary bg-surface-elevated overflow-hidden'>
          <Image
            src='/images/dashboard-screenshot.webp'
            alt='WyrdFold dashboard with new matches, pipeline counters, and a top-matches list'
            width={1280}
            height={944}
            priority
            sizes='(min-width: 1024px) 1280px, 100vw'
            className='h-auto w-full'
          />
        </div>
      </section>

      {/* 2. Credibility — ATS provider strip */}
      <section className='border-y border-border py-8 md:py-10'>
        <div className='flex flex-col items-center gap-3 md:gap-4'>
          <p className='text-xs uppercase tracking-wider text-text-tertiary'>
            Watching roles across
          </p>
          <div className='flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:gap-x-7 font-mono text-sm md:text-base text-text-secondary'>
            {ATS_PROVIDERS.map((name, i) => (
              <span key={name} className='flex items-center gap-x-5 md:gap-x-7'>
                {i > 0 && (
                  <span aria-hidden='true' className='text-text-tertiary'>
                    ·
                  </span>
                )}
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How it works */}
      <section
        id='how-it-works'
        aria-labelledby='how-it-works-heading'
        className='scroll-mt-24 py-16 md:py-24'
      >
        <div className='mx-auto max-w-xl'>
          <Heading
            variant='section'
            as='h2'
            id='how-it-works-heading'
            className='mb-10 md:mb-14 text-center text-balance'
          >
            How it works
          </Heading>
          <ol>
            {STEPS.map((step, i) => {
              const isLast = i === STEPS.length - 1;
              return (
                <li
                  key={step.number}
                  className='grid grid-cols-[auto_1fr] gap-x-5 md:gap-x-6'
                >
                  {/* Marker column: number stacked over the connecting rail.
                    Padding lives on the content column (next sibling) so the
                    rail's flex-1 stretches through the gap between steps. */}
                  <div className='flex flex-col items-center'>
                    <span
                      aria-hidden='true'
                      className='font-mono text-sm md:text-base text-brand-700 tabular-nums leading-none pt-1 dark:text-brand-300'
                    >
                      {step.number}
                    </span>
                    {!isLast && (
                      <span
                        aria-hidden='true'
                        className='mt-2 w-px flex-1 bg-brand-300/25'
                      />
                    )}
                  </div>
                  <div
                    className={`flex flex-col gap-2 ${
                      isLast ? '' : 'pb-10 md:pb-12'
                    }`}
                  >
                    <Heading variant='component' as='h3'>
                      {step.title}
                    </Heading>
                    <Text variant='bodyLg' as='p'>
                      {step.body}
                    </Text>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 4. Trust differentiator */}
      <section
        aria-labelledby='trust-heading'
        className='py-16 md:py-24 border-t border-border'
      >
        <Card
          padding='lg'
          elevated
          className='mx-auto max-w-2xl border-brand-300/40'
        >
          <CardContent className='flex flex-col items-center gap-4 text-center'>
            <span className='flex size-12 items-center justify-center rounded-full bg-brand-300/10 text-brand-700 dark:text-brand-300'>
              <TRUST.icon className='size-6' aria-hidden='true' />
            </span>
            <Heading variant='section' as='h2' id='trust-heading'>
              {TRUST.title}
            </Heading>
            <Text variant='bodyLg' as='p' className='text-text-secondary'>
              {TRUST.body}
            </Text>
            <Alert variant='info' title='Built so you can trust it'>
              WyrdFold never invents experience. Every sentence in a tailored
              application is traced back to something you actually did — so what
              you send is genuinely yours.
            </Alert>
          </CardContent>
        </Card>
      </section>

      {/* 5. Payoff — what you get */}
      <section
        aria-labelledby='payoff-heading'
        className='py-16 md:py-24 border-t border-border'
      >
        <Heading
          variant='section'
          as='h2'
          id='payoff-heading'
          className='mb-10 md:mb-14 text-center text-balance'
        >
          What you get
        </Heading>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6'>
          {CAPABILITIES.map(cap => {
            const Icon = cap.icon;
            return (
              <Card
                key={cap.title}
                padding='lg'
                className='border-border-secondary transition-colors duration-200 motion-reduce:transition-none hover:border-brand-300/60 hover:bg-surface-elevated'
              >
                <CardContent className='flex flex-col gap-3'>
                  <div className='flex items-center gap-3'>
                    <Icon
                      className='size-5 text-brand-700 dark:text-brand-300'
                      aria-hidden='true'
                    />
                    <Heading variant='component' as='h3'>
                      {cap.title}
                    </Heading>
                  </div>
                  <Text variant='body' as='p'>
                    {cap.body}
                  </Text>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 6. Closing CTA */}
      <section
        aria-labelledby='closing-cta-heading'
        className='py-16 md:py-24 border-t border-border'
      >
        <div className='flex flex-col items-center gap-6 text-center'>
          <Heading
            variant='section'
            as='h2'
            id='closing-cta-heading'
            className='max-w-2xl text-balance'
          >
            Stop chasing the search. Let it come to you.
          </Heading>
          <Text variant='body' as='p' className='max-w-xl text-text-secondary'>
            {retired ? (
              <>
                The hosted service has wound down, but the code that ran it is
                open source — read it, fork it, or self-host your own instance.
              </>
            ) : mode === 'saas' && !signupOpen ? (
              <>
                Join the waitlist and we&apos;ll email you the moment a spot
                opens up. WyrdFold is in early access while we get it right, so
                invites go out in small batches.
              </>
            ) : signupOpen ? (
              <>
                Create your free account and let the search run — bring your own
                OpenRouter key, or pick a plan with hosted AI built in.
              </>
            ) : (
              <>Your instance is ready — sign in to get started.</>
            )}
          </Text>
          <div className='flex w-full max-w-md flex-col items-center gap-3'>
            {retired ? (
              <LinkButton name='wyrdfold-footer-source' href={SOURCE_REPO_URL}>
                View the source on GitHub
              </LinkButton>
            ) : mode === 'saas' && !signupOpen ? (
              <>
                <WaitlistForm />
                <Text variant='helper' as='p' className='text-text-tertiary'>
                  Already invited?{' '}
                  <LinkButton
                    name='wyrdfold-footer-sign-in'
                    href='/login'
                    variant='bare'
                    size='sm'
                    className='inline px-0 py-0 text-brand-700 underline underline-offset-4 dark:text-brand-300'
                  >
                    Sign in
                  </LinkButton>
                </Text>
              </>
            ) : (
              <LinkButton name='wyrdfold-footer-sign-in' href='/login'>
                {signupOpen ? 'Create your account' : 'Sign in'}
              </LinkButton>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
