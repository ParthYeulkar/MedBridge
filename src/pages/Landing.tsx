import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, Check, Clock3, Droplet,
  HandHeart, HeartPulse, ShieldCheck, Sparkles, Stethoscope, Users,
} from 'lucide-react'
import { Card, EmergencyNote } from '../components/ui'

const features = [
  { icon: Stethoscope, number: '01', title: 'Find trusted care', text: 'Explore doctors, clinics, hospitals and essential healthcare services in one simple directory.', to: '/explore', label: 'Explore providers', tint: 'bg-[#e6f3ed] text-[#237b6f]' },
  { icon: Droplet, number: '02', title: 'Get help when it matters', text: 'Create a blood or medical assistance request and follow its progress from one place.', to: '/blood-requests', label: 'Request assistance', tint: 'bg-[#fcece9] text-[#bf6659]' },
  { icon: HandHeart, number: '03', title: 'Make care more human', text: 'Connect practical community support with people who need a helping hand.', to: '/register', label: 'Become a volunteer', tint: 'bg-[#edf0fb] text-[#6573b3]' },
]

export default function Landing() {
  return (
    <div className="space-y-20 pb-8 sm:space-y-24">
      <section className="hero-panel px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div className="hero-orb" />
        <div className="relative z-10 grid items-center gap-12 lg:grid-cols-[1.12fr_.88fr]">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-emerald-50">
              <Sparkles size={15} /> A more connected way to care <span className="text-white/50">·</span> Pune, India
            </div>
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-.045em] sm:text-5xl lg:text-[3.65rem]">
              Better care starts with <span className="text-[#bce9d1]">being connected.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-emerald-50/85 sm:text-lg">
              Find healthcare, coordinate medical assistance and bring community support closer — all through one thoughtful platform.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/explore" className="inline-flex items-center gap-2 rounded-full bg-[#f5fbf6] px-5 py-3.5 text-sm font-bold text-[#155b53] shadow-lg transition hover:-translate-y-0.5 hover:bg-white">
                Explore healthcare <ArrowUpRight size={18} />
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20">
                Join the community <ArrowRight size={17} />
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-emerald-50/80">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={16} /> Privacy-aware demo</span>
              <span className="inline-flex items-center gap-2"><HeartPulse size={16} /> Community-first care</span>
            </div>
          </div>
          <div className="relative hidden min-h-[340px] lg:block">
            <div className="hero-glass hero-float absolute right-3 top-5 w-[82%] rounded-[28px] p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><HeartPulse size={24} /></span>
                <span className="rounded-full bg-emerald-200/20 px-3 py-1 text-xs font-semibold text-emerald-50">Care, connected</span>
              </div>
              <p className="mt-7 text-sm font-medium text-emerald-50/75">Your healthcare, in one place</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">A little help goes a long way.</p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/10 p-3"><CalendarDays size={19} /><p className="mt-3 text-xs text-emerald-50/70">Appointments</p><p className="mt-1 font-semibold">Made simpler</p></div>
                <div className="rounded-2xl bg-white/10 p-3"><HandHeart size={19} /><p className="mt-3 text-xs text-emerald-50/70">Community</p><p className="mt-1 font-semibold">Stronger together</p></div>
              </div>
            </div>
            <div className="hero-glass absolute bottom-2 left-0 flex items-center gap-3 rounded-2xl p-4 shadow-xl">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c8ead7] text-[#176c63]"><BadgeCheck size={21} /></span>
              <div><p className="text-sm font-bold">Thoughtful by design</p><p className="text-xs text-emerald-50/70">People before processes</p></div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="section-kicker">What you can do</p><h2 className="display-title mt-2 text-3xl font-semibold sm:text-4xl">One bridge. Many ways to help.</h2></div>
          <p className="max-w-sm text-sm leading-6 text-slate-500">The essentials of care and support, brought into one calm, easy-to-use experience.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <Link key={f.title} to={f.to} className="group block rounded-[22px] focus-visible:outline-offset-4">
              <Card hover className="h-full p-6">
                <div className="flex items-start justify-between">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${f.tint}`}><f.icon size={23} /></span>
                  <span className="text-xs font-bold tracking-[.18em] text-slate-300">{f.number}</span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-navy">{f.title}</h3>
                <p className="mt-2 min-h-[68px] text-sm leading-6 text-slate-500">{f.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-med">{f.label}<ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" /></span>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid items-stretch gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <Card className="p-7 sm:p-8">
          <p className="section-kicker">Built around trust</p>
          <h2 className="display-title mt-2 text-2xl font-semibold">Care should feel safe, clear and human.</h2>
          <ul className="mt-6 space-y-4 text-sm leading-6 text-slate-600">
            <li className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f3ed] text-[#237b6f]"><Check size={15} /></span><span><strong className="text-slate-800">Thoughtful verification.</strong> Doctors appear as verified only after manual admin review.</span></li>
            <li className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f3ed] text-[#237b6f]"><Check size={15} /></span><span><strong className="text-slate-800">Respect for privacy.</strong> Donor phone numbers and home addresses are not shown publicly.</span></li>
            <li className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f3ed] text-[#237b6f]"><Check size={15} /></span><span><strong className="text-slate-800">Professional confirmation.</strong> Blood group matches are not compatibility confirmation; professionals must confirm.</span></li>
            <li className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f3ed] text-[#237b6f]"><Check size={15} /></span><span><strong className="text-slate-800">Role-aware access.</strong> Volunteers do not see patient medical records.</span></li>
          </ul>
        </Card>
        <div className="flex flex-col gap-4">
          <EmergencyNote />
          <Card hover className="flex-1 bg-[#edf6f0] p-6">
            <div className="flex items-center gap-2 text-[#287469]"><Users size={19} /><span className="text-xs font-extrabold uppercase tracking-[.14em]">Get started</span></div>
            <h3 className="mt-3 text-xl font-bold text-navy">A more connected community starts with you.</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Try the demo as a patient, doctor or volunteer and explore how the different experiences fit together.</p>
            <Link to="/login" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#176c63] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#105b54]">Explore the demo <ArrowUpRight size={17} /></Link>
          </Card>
        </div>
      </section>
      <div className="soft-divider" />
      <div className="pb-2 text-center"><p className="text-sm font-semibold text-[#287469]">MedBridge</p><p className="mt-1 text-xs text-slate-400">Bringing care closer, one connection at a time.</p></div>
    </div>
  )
}
