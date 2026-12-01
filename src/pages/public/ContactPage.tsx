import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Mail, MapPin, MessageSquare } from 'lucide-react'
import { z } from 'zod'
import { useToast } from '../../context/ToastContext'
import { submitContactMessage } from '../../services/contactAndReportsService'
import { getErrorMessage } from '../../utils/format'
import { contactSchema } from '../../utils/validators'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'

type ContactValues = z.infer<typeof contactSchema>

export function ContactPage() {
  const toast = useToast()
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  })

  async function onSubmit(values: ContactValues) {
    try {
      await submitContactMessage(values)
      setSubmitted(true)
      reset()
      toast.success('Message sent!', 'Thank you for reaching out. Our team will review it soon.')
    } catch (err) {
      toast.error('Failed to send message', getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Badge variant="indigo">Contact Us</Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Have a question or campus partnership idea?
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Reach out to the SkillSwap Campus team for support, university club collaborations, or
            feedback. Every submission is saved directly for our campus administrators.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <Mail className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">Support Email</p>
                <p className="text-xs text-slate-500">hello@skillswapcampus.edu</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <MapPin className="mt-0.5 h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">Campus Innovation Hub</p>
                <p className="text-xs text-slate-500">Student Entrepreneurship &amp; Learning Center</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <MessageSquare className="mt-0.5 h-5 w-5 text-cyan-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">Response Window</p>
                <p className="text-xs text-slate-500">Typically within 24–48 hours on weekdays</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                  Message Received!
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Your inquiry has been logged in our system and is visible in the Admin Console.
                </p>
                <Button className="mt-6" variant="outline" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      {...register('name')}
                      placeholder="Ahmed Hassan"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="you@university.edu"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Subject</label>
                  <input
                    type="text"
                    {...register('subject')}
                    placeholder="Question about campus onboarding"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-rose-600">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Message</label>
                  <textarea
                    rows={5}
                    {...register('message')}
                    placeholder="Write your message here..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
