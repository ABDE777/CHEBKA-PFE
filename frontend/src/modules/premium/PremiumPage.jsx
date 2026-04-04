import React, { useState } from 'react';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import {
  FiCheck, FiX, FiStar, FiZap, FiShield, FiCpu,
  FiMessageSquare, FiFileText, FiUsers, FiCreditCard,
  FiTrendingUp, FiAward, FiGift
} from 'react-icons/fi';

const PremiumPage = () => {
  const { user } = useKeycloakAuth();
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: { monthly: 0, yearly: 0 },
      description: 'Get started with basic features',
      icon: FiStar,
      color: 'bg-slate-100',
      textColor: 'text-slate-600',
      popular: false,
      features: [
        { text: '3 projects', included: true },
        { text: 'Basic profile', included: true },
        { text: 'Community support', included: true },
        { text: 'Standard search', included: true },
        { text: 'Chat messaging', included: false },
        { text: 'AI Assistant', included: false },
        { text: 'Document analysis', included: false },
        { text: 'Priority support', included: false },
      ]
    },
    {
      id: 'pro',
      name: 'Pro',
      price: { monthly: 19, yearly: 190 },
      description: 'For professionals and freelancers',
      icon: FiZap,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      popular: true,
      features: [
        { text: 'Unlimited projects', included: true },
        { text: 'Enhanced profile + CV builder', included: true },
        { text: 'Priority support', included: true },
        { text: 'Advanced search + filters', included: true },
        { text: 'Unlimited chat + video calls', included: true },
        { text: 'AI Assistant (100 queries/month)', included: true },
        { text: 'Document analysis (10 docs/month)', included: true },
        { text: 'Profile highlighting', included: false },
      ]
    },
    {
      id: 'business',
      name: 'Business',
      price: { monthly: 49, yearly: 490 },
      description: 'For companies and teams',
      icon: FiShield,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      popular: false,
      features: [
        { text: 'Everything in Pro', included: true },
        { text: 'Company verification badge', included: true },
        { text: 'Dedicated account manager', included: true },
        { text: 'Team management (up to 10)', included: true },
        { text: 'AI Assistant (unlimited)', included: true },
        { text: 'Document analysis (unlimited)', included: true },
        { text: 'Profile highlighting', included: true },
        { text: 'Custom integrations', included: true },
      ]
    }
  ];

  const handleSubscribe = (planId) => {
    setSelectedPlan(planId);
    // Would open payment modal or redirect to checkout
    alert(`Selected ${planId} plan. Payment integration would be implemented here.`);
  };

  const faqs = [
    {
      question: 'Can I change plans anytime?',
      answer: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle.'
    },
    {
      question: 'Is there a free trial?',
      answer: 'Yes, Pro and Business plans come with a 14-day free trial. No credit card required.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, PayPal, and bank transfers for Business plans.'
    },
    {
      question: 'Can I get a refund?',
      answer: 'We offer a 30-day money-back guarantee if you\'re not satisfied with your subscription.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-6xl mx-auto px-8 text-center">
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Unlock premium features and take your career or business to the next level
          </p>
        </div>
      </div>

      {/* Billing Toggle */}
      <div className="flex justify-center -mt-8">
        <div className="bg-white rounded-full shadow-lg p-1 flex">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-2 rounded-full font-medium transition ${billingCycle === 'monthly'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-2 rounded-full font-medium transition flex items-center gap-2 ${billingCycle === 'yearly'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            Yearly
            <span className={`text-xs px-2 py-0.5 rounded-full ${billingCycle === 'yearly' ? 'bg-white/20' : 'bg-green-100 text-green-700'
              }`}>
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-6xl mx-auto px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl shadow-lg overflow-hidden transition hover:shadow-xl ${plan.popular ? 'ring-2 ring-blue-500 scale-105' : ''
                }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-blue-500 text-white text-center py-2 text-sm font-medium">
                  Most Popular
                </div>
              )}

              <div className={`p-8 ${plan.popular ? 'pt-14' : ''}`}>
                {/* Plan Header */}
                <div className="text-center mb-6">
                  <div className={`w-16 h-16 ${plan.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <plan.icon size={28} className={plan.id === 'free' ? 'text-slate-600' : 'text-white'} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-slate-500 mt-1">{plan.description}</p>
                </div>

                {/* Price */}
                <div className="text-center mb-6">
                  <span className="text-4xl font-bold text-slate-900">
                    ${plan.price[billingCycle]}
                  </span>
                  <span className="text-slate-500">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={user?.subscription_tier === plan.id}
                  className={`w-full py-3 rounded-xl font-medium transition mb-6 ${user?.subscription_tier === plan.id
                      ? 'bg-green-100 text-green-700 cursor-default'
                      : plan.popular
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  {user?.subscription_tier === plan.id ? 'Current Plan' : 'Get Started'}
                </button>

                {/* Features */}
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      {feature.included ? (
                        <FiCheck className={`${plan.textColor} flex-shrink-0`} size={18} />
                      ) : (
                        <FiX className="text-slate-300 flex-shrink-0" size={18} />
                      )}
                      <span className={feature.included ? 'text-slate-700' : 'text-slate-400'}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Comparison */}
      <div className="max-w-6xl mx-auto px-8 pb-16">
        <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">Compare All Features</h2>
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-4 font-semibold text-slate-700">Feature</th>
                <th className="text-center p-4 font-semibold text-slate-700">Free</th>
                <th className="text-center p-4 font-semibold text-blue-600">Pro</th>
                <th className="text-center p-4 font-semibold text-purple-600">Business</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { name: 'Projects', free: '3', pro: 'Unlimited', business: 'Unlimited' },
                { name: 'AI Assistant Queries', free: '-', pro: '100/mo', business: 'Unlimited' },
                { name: 'Document Analysis', free: '-', pro: '10/mo', business: 'Unlimited' },
                { name: 'Video Calls', free: '-', pro: 'Unlimited', business: 'Unlimited' },
                { name: 'Team Members', free: '-', pro: '-', business: '10' },
                { name: 'Support', free: 'Community', pro: 'Priority', business: 'Dedicated Manager' },
                { name: 'Verification Badge', free: '-', pro: '-', business: '✓' },
                { name: 'API Access', free: '-', pro: 'Limited', business: 'Full' },
              ].map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-4 text-slate-700">{row.name}</td>
                  <td className="p-4 text-center text-slate-500">{row.free}</td>
                  <td className="p-4 text-center text-slate-700 font-medium">{row.pro}</td>
                  <td className="p-4 text-center text-purple-600 font-medium">{row.business}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto px-8 pb-16">
        <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-2">{faq.question}</h3>
              <p className="text-slate-600">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Footer */}
      <div className="bg-slate-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-slate-400 mb-8">
            Join thousands of professionals and companies already using CHEBKA Premium
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => handleSubscribe('pro')}
              className="px-8 py-3 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition"
            >
              Start Free Trial
            </button>
            <button className="px-8 py-3 bg-white/10 text-white rounded-full font-medium hover:bg-white/20 transition">
              Contact Sales
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumPage;
