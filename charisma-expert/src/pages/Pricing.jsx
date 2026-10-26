import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, X, Lock, Loader2, ExternalLink } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { listPlans } from '../api/subscriptions'
import { createCheckout } from '../api/payments'
import { formatLimit } from '../utils/format'
import { useAuth } from '../contexts/AuthContext'

function PricingHeader() {
  return (
    <section className="pt-16 pb-6 bg-white text-center px-4">
      <h1 className="text-4xl font-bold text-gray-900 mb-3">Training Pricing</h1>
      <p className="text-gray-500 max-w-2xl mx-auto text-base sm:text-lg">
        Start with self-paced access to fictional training scenarios. Upgrade for additional scenarios, advanced practice modules, and expanded training features.
      </p>
    </section>
  )
}

function PricingCard({ plan, isPopular, isFree, price, billingPeriod, subscribingTo, onPlanClick }) {
  return (
    <div
      className={`relative rounded-3xl border-2 p-6 sm:p-8 xl:p-10 flex flex-col bg-white min-h-[560px] ${
        isPopular ? 'border-navy-800 shadow-2xl xl:scale-105 z-10' : 'border-gray-200 shadow-sm z-0'
      }`}
    >
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="bg-navy-800 text-white text-xs font-semibold px-4 py-1.5 rounded-full whitespace-nowrap shadow-sm">
            Most Popular
          </span>
        </div>
      )}

      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{plan.display_name}</h2>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed min-h-[38px]">
          {isFree
            ? 'Try KLYVOREK free for up to 3 document generations. No credit card required.'
            : plan.description || 'Access essential documentation training tools with fictional scenarios.'}
        </p>
      </div>

      <div className="mb-6 sm:mb-8">
        <div className="flex items-baseline flex-wrap gap-1">
          <span className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-gray-900 tracking-tight shrink-0">
            {isFree ? '$0' : `$${price}`}
          </span>
          {!isFree && (
            <span className="text-gray-500 text-base sm:text-lg font-medium">
              {billingPeriod === 'yearly' ? '/yr' : '/mo'}
            </span>
          )}
        </div>
        {!isFree && billingPeriod === 'yearly' && (
          <p className="mt-2 text-xs font-semibold text-emerald-700">Two months free compared with monthly billing.</p>
        )}
      </div>

      <ul className="space-y-3 sm:space-y-4 mb-8 sm:mb-10 flex-1">
        <li className="flex items-start gap-3">
          <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" />
          <span className="text-xs sm:text-sm text-gray-700 font-medium leading-snug">Incident Reports</span>
        </li>
        <li className="flex items-start gap-3">
          <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" />
          <span className="text-xs sm:text-sm text-gray-700 font-medium leading-snug">
            {isFree ? '3 Total Generations During Evaluation' : `${formatLimit(plan.document_limit)} Incident Reports / Month`}
          </span>
        </li>
        {isFree && (
          <li className="flex items-start gap-3">
            <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" />
            <span className="text-xs sm:text-sm text-gray-700 font-medium leading-snug">No Credit Card</span>
          </li>
        )}
        {(plan.can_search_warrant || plan.can_arrest_warrant) && !isFree && (
          <li className="flex items-start gap-3">
            <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" />
            <span className="text-xs sm:text-sm text-gray-700 font-medium leading-snug">
              {formatLimit(plan.warrant_document_limit)} Warrants / Month
            </span>
          </li>
        )}
        <li className="flex items-start gap-3">
          {plan.can_search_warrant ? <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" /> : <X size={18} className="text-gray-300 shrink-0 mt-0.5" />}
          <span className={`text-xs sm:text-sm ${plan.can_search_warrant ? 'text-gray-700 font-medium' : 'text-gray-400'} leading-snug`}>
            Search Warrants
          </span>
        </li>
        <li className="flex items-start gap-3">
          {plan.can_arrest_warrant ? <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" /> : <X size={18} className="text-gray-300 shrink-0 mt-0.5" />}
          <span className={`text-xs sm:text-sm ${plan.can_arrest_warrant ? 'text-gray-700 font-medium' : 'text-gray-400'} leading-snug`}>
            Arrest Warrants
          </span>
        </li>
        {(plan.can_export_pdf || plan.can_export_docx) && (
          <li className="flex items-start gap-3">
            <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" />
            <span className="text-xs sm:text-sm text-gray-700 font-medium leading-snug">
              {plan.can_export_docx ? 'PDF + Editable DOCX Export' : 'PDF Export'}
            </span>
          </li>
        )}
      </ul>

      <button
        onClick={() => onPlanClick(plan)}
        disabled={subscribingTo === plan.id}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center ${
          isPopular
            ? 'bg-navy-800 text-white hover:bg-navy-700 disabled:opacity-70'
            : 'border-2 border-gray-200 text-gray-700 hover:border-navy-800 hover:text-navy-800 disabled:opacity-70'
        }`}
      >
        {subscribingTo === plan.id ? <Loader2 className="animate-spin" size={18} /> : isFree ? 'Start Free Training' : isPopular ? 'Select Plus Plan' : 'Select Plan'}
      </button>
    </div>
  )
}

function PremiumNotificationSection() {
  return (
    <section className="py-12 bg-gray-50">
      <div className="w-full px-6 lg:px-10 xl:px-20 2xl:px-32">
        <div className="border border-gray-200 rounded-3xl p-8 xl:p-10 bg-white shadow-sm">
          <p className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-4">
            <Lock size={15} className="text-yellow-500" />
            System Notification Example
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
            <Lock size={36} className="text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Premium Module Locked</h3>
            <p className="text-sm text-gray-600 max-w-sm mx-auto mb-6">
              Upgrade to a paid plan to continue training and unlock additional scenarios and advanced practice modules.
            </p>
            <Link
              to="/signup"
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors inline-block"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Pricing() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [subscribingTo, setSubscribingTo] = useState(null)
  const [billingPeriod, setBillingPeriod] = useState('monthly')
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    listPlans()
      .then(({ data }) => setPlans(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handlePlanClick = async (plan) => {
    if (!user) {
      navigate('/signup')
      return
    }
    if (plan.name === 'free' || parseFloat(plan.price_monthly) === 0) {
      navigate('/dashboard')
      return
    }

    setSubscribingTo(plan.id)
    try {
      const { data } = await createCheckout(plan.name, billingPeriod)
      if (data.checkout_url) {
        window.location.href = data.checkout_url
        return
      }
      navigate('/dashboard/profile')
    } catch (err) {
      const msg = err?.response?.data?.error?.detail || 'Failed to start checkout. Please try again.'
      alert(msg)
    } finally {
      setSubscribingTo(null)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <PricingHeader />

      <section className="py-16 bg-white">
        <div className="w-full px-6 lg:px-10 xl:px-20 2xl:px-32">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
          ) : plans.length === 0 ? (
            <div className="text-center py-20 text-gray-500">No subscription plans found.</div>
          ) : (
            <>
              <div className="mb-10 flex justify-center">
                <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1">
                  {['monthly', 'yearly'].map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setBillingPeriod(period)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                        billingPeriod === period ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {period === 'yearly' ? 'Annual - 2 months free' : 'Monthly'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12 items-stretch">
                {plans.map((plan, idx) => {
                  const isPopular = idx === 1 || plan.name === 'standard'
                  const isFree = plan.name === 'free'
                  const price = billingPeriod === 'yearly' ? plan.price_yearly : plan.price_monthly

                  return (
                    <PricingCard
                      key={plan.id}
                      plan={plan}
                      isPopular={isPopular}
                      isFree={isFree}
                      price={price}
                      billingPeriod={billingPeriod}
                      subscribingTo={subscribingTo}
                      onPlanClick={handlePlanClick}
                    />
                  )
                })}
              </div>

              {/* Recurring Subscription Terms & Policy Disclosure */}
              <div className="mt-8 max-w-3xl mx-auto bg-gray-50 border border-gray-200/90 rounded-2xl p-5 sm:p-6 text-center text-xs text-gray-600 leading-relaxed shadow-xs">
                <p className="font-semibold text-gray-800 mb-1.5 text-sm">Subscription & Renewal Terms</p>
                <p>
                  Paid subscriptions renew automatically on your monthly billing anniversary. Unused allowances expire at the end of each billing period and do not roll over. New allowances become available upon successful renewal. No automatic overage fees are ever charged. You can cancel future renewals at any time from your dashboard while retaining paid access through the end of your current billing period.
                </p>
              </div>

              {/* Scenarios Purchase Notice */}
              <div className="mt-12 max-w-3xl mx-auto bg-blue-50/80 border border-blue-200/90 rounded-2xl p-6 sm:p-7 text-center shadow-xs">
                <p className="text-gray-800 text-sm sm:text-base font-medium mb-4 leading-relaxed">
                  Platform plans cover KLYVOREK access. Paid training scenarios are purchased separately through the KLYVOREK Institute.
                </p>
                <a
                  href="https://klyvorekinstitute.com/scenarios-2/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-xs transition-all hover:shadow hover:-translate-y-0.5"
                >
                  Explore Scenarios <ExternalLink size={15} />
                </a>
              </div>
            </>
          )}
        </div>
      </section>

      <PremiumNotificationSection />

      <section className="py-10 bg-white text-center">
        <p className="text-gray-500 mb-2">Have questions about training, scenarios, or instructor access?</p>
        <Link to="/faq" className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
          Read our Frequently Asked Questions
        </Link>
      </section>

      <Footer />
    </div>
  )
}
