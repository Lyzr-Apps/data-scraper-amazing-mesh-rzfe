'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSearch, FiExternalLink, FiMenu, FiX, FiClock, FiFilter, FiAlertCircle, FiRefreshCw, FiChevronRight, FiGlobe, FiUsers, FiTrendingUp, FiDollarSign, FiMapPin, FiCalendar, FiLinkedin, FiBarChart2, FiLayers } from 'react-icons/fi'
import { HiOutlineTrendingUp, HiOutlineTrendingDown, HiOutlineMinus, HiOutlineSparkles } from 'react-icons/hi'
import { BsTwitterX, BsInstagram, BsFacebook, BsLinkedin, BsYoutube, BsTiktok, BsPeople } from 'react-icons/bs'

// ─── Types ────────────────────────────────────────────────────────────────────

interface GrowthIndicator {
  metric: string
  value: string
  trend: string
}

interface Leader {
  name: string
  title: string
  background: string
  linkedin_url: string
  notable_achievements: string[]
}

interface BoardMember {
  name: string
  role: string
  background: string
}

interface SocialPlatform {
  platform_name: string
  handle: string
  followers: string
  engagement_rate: string
  posting_frequency: string
  sentiment: string
  recent_topics: string[]
}

interface Competitor {
  name: string
  industry: string
  description: string
  market_position: string
  key_differentiator: string
}

interface NewsItem {
  headline: string
  source: string
  date: string
  snippet: string
  url: string
}

interface FundingRound {
  round: string
  amount: string
  date: string
  investors: string
}

interface CompanyReport {
  company_name: string
  summary: string
  overview: {
    industry: string
    founded: string
    headquarters: string
    employee_count: string
    revenue_estimate: string
    website: string
    description: string
    business_model: string
    funding_total: string
    key_products_services: string[]
    recent_milestones: string[]
    growth_indicators: GrowthIndicator[]
  }
  leadership: {
    leaders: Leader[]
    board_members: BoardMember[]
    organizational_summary: string
  }
  social_media: {
    platforms: SocialPlatform[]
    overall_sentiment: string
    sentiment_score: string
    brand_perception_summary: string
  }
  competitors: {
    competitors: Competitor[]
    market_trends: string[]
  }
  news: {
    recent_news: NewsItem[]
    funding_rounds: FundingRound[]
  }
  overall_sentiment: string
  sentiment_score: string
}

interface HistoryItem {
  id: string
  company_name: string
  date: string
  sentiment_score: string
  industry: string
  report: CompanyReport
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MANAGER_AGENT_ID = '699ff71d53661e46772f0920'
const HISTORY_KEY = 'companyscope_history'
const TABS = ['Overview', 'Leadership', 'Social Media', 'Business Metrics', 'Competitors', 'News'] as const
type TabName = typeof TABS[number]

const LOADING_MESSAGES = [
  'Scanning social media presence...',
  'Analyzing leadership team...',
  'Gathering business metrics...',
  'Fetching latest news coverage...',
  'Researching competitor landscape...',
  'Compiling intelligence report...',
  'Synthesizing findings...',
]

// ─── Sample Data ──────────────────────────────────────────────────────────────

const SAMPLE_REPORT: CompanyReport = {
  company_name: 'Acme Corp',
  summary: 'Acme Corp is a leading enterprise SaaS company specializing in cloud-native infrastructure automation. Founded in 2015, the company has grown rapidly to serve over 2,000 enterprise clients globally, with a strong focus on developer experience and operational efficiency.',
  overview: {
    industry: 'Enterprise Software / SaaS',
    founded: '2015',
    headquarters: 'San Francisco, CA',
    employee_count: '3,200',
    revenue_estimate: '$450M ARR',
    website: 'https://acmecorp.com',
    description: 'Acme Corp provides cloud-native infrastructure automation tools that help enterprises deploy, manage, and scale their applications with ease. Their platform integrates seamlessly with major cloud providers and offers robust monitoring, security compliance, and cost optimization.',
    business_model: 'B2B SaaS with tiered subscription pricing. Enterprise plans include dedicated support and custom integrations. Average contract value of $225K with net revenue retention of 135%.',
    funding_total: '$380M',
    key_products_services: ['CloudDeploy Platform', 'InfraManager Pro', 'DevOps Analytics Suite', 'Security Compliance Engine'],
    recent_milestones: ['Achieved $450M ARR milestone in Q3 2025', 'Expanded to APAC with Tokyo office', 'Launched AI-powered deployment optimization', 'Won "Best DevOps Platform" at CloudWorld 2025'],
    growth_indicators: [
      { metric: 'Revenue Growth (YoY)', value: '42%', trend: 'up' },
      { metric: 'Customer Retention', value: '96%', trend: 'up' },
      { metric: 'Employee Growth', value: '28%', trend: 'up' },
      { metric: 'Market Share', value: '12.5%', trend: 'stable' },
    ],
  },
  leadership: {
    leaders: [
      { name: 'Sarah Chen', title: 'Chief Executive Officer', background: 'Previously VP of Engineering at AWS. Stanford CS PhD. 15+ years in cloud infrastructure.', linkedin_url: 'https://linkedin.com/in/sarachen', notable_achievements: ['Led AWS Lambda launch team', 'Forbes 40 Under 40', 'Named top SaaS CEO 2024'] },
      { name: 'Marcus Rivera', title: 'Chief Technology Officer', background: 'Former Principal Engineer at Google Cloud. MIT graduate. Expert in distributed systems and container orchestration.', linkedin_url: 'https://linkedin.com/in/mrivera', notable_achievements: ['Architected Kubernetes auto-scaling', '12 patents in distributed computing'] },
      { name: 'Emily Nakamura', title: 'Chief Financial Officer', background: 'Previously CFO at Datadog. Harvard MBA. Deep expertise in SaaS financial modeling and IPO preparation.', linkedin_url: 'https://linkedin.com/in/enakamura', notable_achievements: ['Led Datadog through IPO', 'Named top CFO in SaaS'] },
      { name: 'David Okonkwo', title: 'VP of Sales', background: 'Former Sales Director at Salesforce. Built enterprise sales teams across NA and EMEA.', linkedin_url: 'https://linkedin.com/in/dokonkwo', notable_achievements: ['Grew ARR from $50M to $200M at prior role'] },
    ],
    board_members: [
      { name: 'Jennifer Walsh', role: 'Board Chair', background: 'Managing Partner at Sequoia Capital. Board member at 6 public tech companies.' },
      { name: 'Robert Kim', role: 'Independent Director', background: 'Former CTO of Microsoft Azure. Technology industry veteran with 25+ years experience.' },
      { name: 'Priya Sharma', role: 'Independent Director', background: 'CEO of TechForward Foundation. Expert in enterprise digital transformation.' },
    ],
    organizational_summary: 'Acme Corp has a strong leadership team with deep enterprise software and cloud infrastructure experience. The executive team combines technical expertise with proven go-to-market execution, positioning the company well for continued growth and potential IPO.',
  },
  social_media: {
    platforms: [
      { platform_name: 'X (Twitter)', handle: '@AcmeCorp', followers: '125,000', engagement_rate: '3.2%', posting_frequency: '4-5 posts/day', sentiment: 'Positive', recent_topics: ['Cloud automation', 'DevOps best practices', 'AI deployment', 'Customer success stories'] },
      { platform_name: 'LinkedIn', handle: 'Acme Corp', followers: '280,000', engagement_rate: '4.8%', posting_frequency: '2-3 posts/day', sentiment: 'Very Positive', recent_topics: ['Hiring announcements', 'Product launches', 'Industry insights', 'Company culture'] },
      { platform_name: 'YouTube', handle: 'Acme Corp', followers: '45,000', engagement_rate: '6.1%', posting_frequency: '2-3 videos/week', sentiment: 'Positive', recent_topics: ['Product tutorials', 'Customer interviews', 'Tech talks', 'Conference recordings'] },
    ],
    overall_sentiment: 'Positive',
    sentiment_score: '78',
    brand_perception_summary: 'Acme Corp enjoys strong brand perception in the developer community, with high engagement on technical content. LinkedIn presence is particularly strong for talent acquisition. Sentiment is consistently positive across all platforms with minimal negative mentions.',
  },
  competitors: {
    competitors: [
      { name: 'HashiCorp', industry: 'Infrastructure Automation', description: 'Provider of multi-cloud infrastructure automation tools including Terraform and Vault.', market_position: 'Market leader in infrastructure as code', key_differentiator: 'Open-source ecosystem and community adoption' },
      { name: 'Pulumi', industry: 'Cloud Engineering', description: 'Infrastructure as code platform supporting general-purpose programming languages.', market_position: 'Growing challenger in IaC space', key_differentiator: 'Developer-friendly approach using familiar programming languages' },
      { name: 'GitLab', industry: 'DevOps Platform', description: 'Complete DevOps lifecycle tool from planning to monitoring.', market_position: 'Strong position in integrated DevOps', key_differentiator: 'All-in-one DevOps platform reducing toolchain complexity' },
      { name: 'Datadog', industry: 'Cloud Monitoring', description: 'Cloud monitoring and analytics platform for infrastructure and applications.', market_position: 'Leader in observability', key_differentiator: 'Comprehensive monitoring with strong AI/ML capabilities' },
    ],
    market_trends: ['AI-driven infrastructure optimization', 'Platform engineering adoption', 'Multi-cloud strategy acceleration', 'Security shift-left movement', 'FinOps and cloud cost management'],
  },
  news: {
    recent_news: [
      { headline: 'Acme Corp Reaches $450M ARR Milestone', source: 'TechCrunch', date: '2025-09-15', snippet: 'Acme Corp announced it has reached $450M in annual recurring revenue, marking 42% year-over-year growth driven by enterprise adoption.', url: 'https://techcrunch.com/acme-450m' },
      { headline: 'Acme Corp Expands to Asia-Pacific Region', source: 'Bloomberg', date: '2025-08-22', snippet: 'The company opened its first APAC office in Tokyo, targeting the rapidly growing cloud infrastructure market in Japan and Southeast Asia.', url: 'https://bloomberg.com/acme-apac' },
      { headline: 'Acme Launches AI-Powered Deployment Optimization', source: 'VentureBeat', date: '2025-07-10', snippet: 'New AI features automatically optimize deployment pipelines, reducing deployment times by up to 60% according to early adopters.', url: 'https://venturebeat.com/acme-ai' },
      { headline: 'Acme Corp Named Best DevOps Platform 2025', source: 'InfoWorld', date: '2025-06-28', snippet: 'InfoWorld awarded Acme Corp its top DevOps platform designation, citing exceptional developer experience and enterprise-grade reliability.', url: 'https://infoworld.com/acme-award' },
    ],
    funding_rounds: [
      { round: 'Series D', amount: '$150M', date: '2024-03-15', investors: 'Sequoia Capital, Andreessen Horowitz, Tiger Global' },
      { round: 'Series C', amount: '$100M', date: '2022-09-20', investors: 'Sequoia Capital, Accel Partners' },
      { round: 'Series B', amount: '$80M', date: '2021-01-10', investors: 'Accel Partners, GV (Google Ventures)' },
      { round: 'Series A', amount: '$30M', date: '2019-06-05', investors: 'GV (Google Ventures), Y Combinator' },
    ],
  },
  overall_sentiment: 'Positive',
  sentiment_score: '78',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-[#cdd1d9]">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-[#cdd1d9]">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-[#cdd1d9]">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-[#7a8396]">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-[#7a8396]">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-[#7a8396]">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-[#cdd1d9]">{part}</strong> : part)
}

function getInitials(name: string): string {
  if (!name) return '??'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function getInitialColor(name: string): string {
  const colors = ['#3b82f6', '#22c55e', '#a855f7', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#8b5cf6']
  let hash = 0
  for (let i = 0; i < (name?.length ?? 0); i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

function getSentimentColor(score: number): string {
  if (score >= 67) return '#22c55e'
  if (score >= 34) return '#f59e0b'
  return '#ef4444'
}

function getPlatformIcon(name: string) {
  const lower = (name ?? '').toLowerCase()
  if (lower.includes('twitter') || lower.includes('x (') || lower.includes('x/twitter')) return <BsTwitterX className="w-5 h-5" />
  if (lower.includes('instagram')) return <BsInstagram className="w-5 h-5" />
  if (lower.includes('facebook')) return <BsFacebook className="w-5 h-5" />
  if (lower.includes('linkedin')) return <BsLinkedin className="w-5 h-5" />
  if (lower.includes('youtube')) return <BsYoutube className="w-5 h-5" />
  if (lower.includes('tiktok')) return <BsTiktok className="w-5 h-5" />
  return <FiGlobe className="w-5 h-5" />
}

function getTrendIcon(trend: string) {
  const lower = (trend ?? '').toLowerCase()
  if (lower === 'up' || lower === 'increasing' || lower === 'positive') return <HiOutlineTrendingUp className="w-4 h-4 text-[#22c55e]" />
  if (lower === 'down' || lower === 'decreasing' || lower === 'negative') return <HiOutlineTrendingDown className="w-4 h-4 text-[#ef4444]" />
  return <HiOutlineMinus className="w-4 h-4 text-[#f59e0b]" />
}

function getTrendColor(trend: string): string {
  const lower = (trend ?? '').toLowerCase()
  if (lower === 'up' || lower === 'increasing' || lower === 'positive') return 'text-[#22c55e]'
  if (lower === 'down' || lower === 'decreasing' || lower === 'negative') return 'text-[#ef4444]'
  return 'text-[#f59e0b]'
}

function getSentimentBarColor(sentiment: string): string {
  const lower = (sentiment ?? '').toLowerCase()
  if (lower.includes('very positive')) return 'bg-[#22c55e]'
  if (lower.includes('positive')) return 'bg-[#22c55e]'
  if (lower.includes('negative')) return 'bg-[#ef4444]'
  return 'bg-[#f59e0b]'
}

function getSentimentBarPct(sentiment: string): number {
  const lower = (sentiment ?? '').toLowerCase()
  if (lower.includes('very positive')) return 90
  if (lower.includes('positive')) return 75
  if (lower.includes('negative')) return 30
  if (lower.includes('neutral')) return 50
  return 60
}

// ─── Sub-Components ───────────────────────────────────────────────────────────

function SentimentGauge({ score, size = 120 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2
  const circumference = 2 * Math.PI * radius
  const clampedScore = Math.max(0, Math.min(100, score))
  const offset = circumference - (clampedScore / 100) * circumference
  const color = getSentimentColor(clampedScore)

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" style={{ position: 'absolute', top: 0, left: 0 }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#252d3a" strokeWidth="8" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="flex flex-col items-center justify-center z-10">
        <span className="font-mono text-2xl font-bold text-[#cdd1d9]">{clampedScore}</span>
        <span className="text-[10px] text-[#7a8396] uppercase tracking-wider">/ 100</span>
      </div>
    </div>
  )
}

function MetricCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-3.5">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[#7a8396]">{icon}</span>
        <span className="text-[10px] text-[#7a8396] uppercase tracking-wider">{label}</span>
      </div>
      <p className="font-mono text-sm font-semibold text-[#cdd1d9] truncate">{value || '--'}</p>
    </div>
  )
}

function SkeletonLoader() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-6 bg-[#2a3040] rounded-sm w-3/4" />
      <div className="h-4 bg-[#2a3040] rounded-sm w-1/2" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <div key={k} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
            <div className="h-3 bg-[#2a3040] rounded-sm w-2/3 mb-2" />
            <div className="h-5 bg-[#2a3040] rounded-sm w-1/2" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
        {[0, 1, 2, 3].map((k) => (
          <div key={k} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
            <div className="h-4 bg-[#2a3040] rounded-sm w-full mb-2" />
            <div className="h-3 bg-[#2a3040] rounded-sm w-5/6" />
            <div className="h-3 bg-[#2a3040] rounded-sm w-2/3 mt-1" />
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Tab Content ──────────────────────────────────────────────────────────────

function OverviewTab({ report }: { report: CompanyReport }) {
  const overview = report?.overview
  const score = parseInt(report?.sentiment_score || '0', 10) || 0
  const indicators = Array.isArray(overview?.growth_indicators) ? overview.growth_indicators : []
  const milestones = Array.isArray(overview?.recent_milestones) ? overview.recent_milestones : []
  const products = Array.isArray(overview?.key_products_services) ? overview.key_products_services : []

  return (
    <div className="space-y-5">
      {overview?.description && (
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-2">Company Description</h3>
          <p className="text-sm text-[#cdd1d9] leading-relaxed">{overview.description}</p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <MetricCard label="Founded" value={overview?.founded ?? '--'} icon={<FiCalendar className="w-3.5 h-3.5" />} />
        <MetricCard label="Headquarters" value={overview?.headquarters ?? '--'} icon={<FiMapPin className="w-3.5 h-3.5" />} />
        <MetricCard label="Employees" value={overview?.employee_count ?? '--'} icon={<FiUsers className="w-3.5 h-3.5" />} />
        <MetricCard label="Revenue" value={overview?.revenue_estimate ?? '--'} icon={<FiDollarSign className="w-3.5 h-3.5" />} />
        <MetricCard label="Industry" value={overview?.industry ?? '--'} icon={<FiLayers className="w-3.5 h-3.5" />} />
        <MetricCard label="Website" value={overview?.website ?? '--'} icon={<FiGlobe className="w-3.5 h-3.5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-5 flex flex-col items-center justify-center">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Overall Sentiment</h3>
          <SentimentGauge score={score} size={130} />
          <span className="text-xs text-[#7a8396] mt-3 capitalize">{report?.overall_sentiment ?? '--'}</span>
        </div>

        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4 lg:col-span-2">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Growth Indicators</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {indicators.map((g, i) => (
              <div key={i} className="bg-[#232a36] rounded-sm p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#7a8396]">{g?.metric ?? '--'}</p>
                  <p className="font-mono text-lg font-bold text-[#cdd1d9]">{g?.value ?? '--'}</p>
                </div>
                <div className="flex items-center gap-1">
                  {getTrendIcon(g?.trend ?? '')}
                  <span className={`text-xs font-mono capitalize ${getTrendColor(g?.trend ?? '')}`}>{g?.trend ?? '--'}</span>
                </div>
              </div>
            ))}
            {indicators.length === 0 && <p className="text-sm text-[#7a8396] col-span-2">No growth indicators available.</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Key Products & Services</h3>
          <div className="flex flex-wrap gap-2">
            {products.map((p, i) => (
              <span key={i} className="px-2.5 py-1 bg-[#232a36] text-[#cdd1d9] text-xs rounded-sm border border-[#252d3a]">{p}</span>
            ))}
            {products.length === 0 && <p className="text-sm text-[#7a8396]">No products listed.</p>}
          </div>
        </div>

        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Recent Milestones</h3>
          <ul className="space-y-2">
            {milestones.map((m, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-[#cdd1d9]">
                <FiChevronRight className="w-3.5 h-3.5 mt-0.5 text-[#3b82f6] shrink-0" />
                <span>{m}</span>
              </li>
            ))}
            {milestones.length === 0 && <p className="text-sm text-[#7a8396]">No milestones available.</p>}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-2">Total Funding</h3>
          <p className="font-mono text-2xl font-bold text-[#3b82f6]">{overview?.funding_total || '--'}</p>
        </div>
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-2">Business Model</h3>
          <p className="text-sm text-[#cdd1d9] leading-relaxed">{overview?.business_model || 'Not available.'}</p>
        </div>
      </div>
    </div>
  )
}

function LeadershipTab({ report }: { report: CompanyReport }) {
  const leadership = report?.leadership
  const leaders = Array.isArray(leadership?.leaders) ? leadership.leaders : []
  const boardMembers = Array.isArray(leadership?.board_members) ? leadership.board_members : []

  return (
    <div className="space-y-5">
      {leadership?.organizational_summary && (
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-2">Organizational Summary</h3>
          {renderMarkdown(leadership.organizational_summary)}
        </div>
      )}

      <div>
        <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Executive Team</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {leaders.map((leader, i) => {
            const achievements = Array.isArray(leader?.notable_achievements) ? leader.notable_achievements : []
            return (
              <div key={i} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0" style={{ backgroundColor: getInitialColor(leader?.name ?? '') }}>
                    {getInitials(leader?.name ?? '')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-sm text-[#cdd1d9]">{leader?.name ?? 'Unknown'}</h4>
                      {leader?.linkedin_url && (
                        <a href={leader.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:text-[#60a5fa] transition-colors">
                          <FiLinkedin className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-[#3b82f6] mb-1.5">{leader?.title ?? ''}</p>
                    <p className="text-xs text-[#7a8396] leading-relaxed">{leader?.background ?? ''}</p>
                    {achievements.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {achievements.map((a, j) => (
                          <div key={j} className="flex items-start gap-1.5 text-xs text-[#7a8396]">
                            <HiOutlineSparkles className="w-3 h-3 mt-0.5 text-[#f59e0b] shrink-0" />
                            <span>{a}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
          {leaders.length === 0 && <p className="text-sm text-[#7a8396] col-span-2">No leadership data available.</p>}
        </div>
      </div>

      {boardMembers.length > 0 && (
        <div>
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Board of Directors</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {boardMembers.map((bm, i) => (
              <div key={i} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-3.5">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: getInitialColor(bm?.name ?? '') }}>
                    {getInitials(bm?.name ?? '')}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[#cdd1d9]">{bm?.name ?? 'Unknown'}</h4>
                    <p className="text-xs text-[#3b82f6]">{bm?.role ?? ''}</p>
                  </div>
                </div>
                <p className="text-xs text-[#7a8396] leading-relaxed">{bm?.background ?? ''}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SocialMediaTab({ report }: { report: CompanyReport }) {
  const social = report?.social_media
  const platforms = Array.isArray(social?.platforms) ? social.platforms : []
  const sentimentScore = parseInt(social?.sentiment_score || '0', 10) || 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-5 flex flex-col items-center justify-center">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Social Sentiment</h3>
          <SentimentGauge score={sentimentScore} size={130} />
          <span className="text-xs text-[#7a8396] mt-3 capitalize">{social?.overall_sentiment ?? '--'}</span>
        </div>
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4 lg:col-span-2">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-2">Brand Perception Summary</h3>
          <p className="text-sm text-[#cdd1d9] leading-relaxed">{social?.brand_perception_summary || 'No brand perception data available.'}</p>
        </div>
      </div>

      <div>
        <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Platform Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {platforms.map((p, i) => {
            const topics = Array.isArray(p?.recent_topics) ? p.recent_topics : []
            const barPct = getSentimentBarPct(p?.sentiment ?? '')
            return (
              <div key={i} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="text-[#3b82f6]">{getPlatformIcon(p?.platform_name ?? '')}</span>
                  <div>
                    <h4 className="text-sm font-semibold text-[#cdd1d9]">{p?.platform_name ?? 'Unknown'}</h4>
                    <p className="text-xs text-[#7a8396]">{p?.handle ?? ''}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-2 mb-3 text-xs">
                  <div>
                    <span className="text-[#7a8396]">Followers</span>
                    <p className="font-mono font-semibold text-[#cdd1d9]">{p?.followers ?? '--'}</p>
                  </div>
                  <div>
                    <span className="text-[#7a8396]">Engagement</span>
                    <p className="font-mono font-semibold text-[#cdd1d9]">{p?.engagement_rate ?? '--'}</p>
                  </div>
                  <div>
                    <span className="text-[#7a8396]">Frequency</span>
                    <p className="font-mono font-semibold text-[#cdd1d9]">{p?.posting_frequency ?? '--'}</p>
                  </div>
                  <div>
                    <span className="text-[#7a8396]">Sentiment</span>
                    <p className="font-mono font-semibold text-[#cdd1d9] capitalize">{p?.sentiment ?? '--'}</p>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="h-1.5 bg-[#232a36] rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${getSentimentBarColor(p?.sentiment ?? '')}`} style={{ width: `${barPct}%` }} />
                  </div>
                </div>

                {topics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {topics.map((t, j) => (
                      <span key={j} className="px-2 py-0.5 bg-[#232a36] text-[#7a8396] text-[10px] rounded-sm border border-[#252d3a]">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          {platforms.length === 0 && <p className="text-sm text-[#7a8396] col-span-3">No social media data available.</p>}
        </div>
      </div>
    </div>
  )
}

function BusinessMetricsTab({ report }: { report: CompanyReport }) {
  const overview = report?.overview
  const indicators = Array.isArray(overview?.growth_indicators) ? overview.growth_indicators : []
  const products = Array.isArray(overview?.key_products_services) ? overview.key_products_services : []
  const milestones = Array.isArray(overview?.recent_milestones) ? overview.recent_milestones : []

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-5 flex flex-col items-center">
          <FiDollarSign className="w-6 h-6 text-[#3b82f6] mb-2" />
          <span className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-1">Revenue Estimate</span>
          <span className="font-mono text-xl font-bold text-[#cdd1d9]">{overview?.revenue_estimate || '--'}</span>
        </div>
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-5 flex flex-col items-center">
          <BsPeople className="w-6 h-6 text-[#22c55e] mb-2" />
          <span className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-1">Employees</span>
          <span className="font-mono text-xl font-bold text-[#cdd1d9]">{overview?.employee_count || '--'}</span>
        </div>
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-5 flex flex-col items-center">
          <FiTrendingUp className="w-6 h-6 text-[#a855f7] mb-2" />
          <span className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-1">Total Funding</span>
          <span className="font-mono text-xl font-bold text-[#cdd1d9]">{overview?.funding_total || '--'}</span>
        </div>
      </div>

      <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
        <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Growth Indicators</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {indicators.map((g, i) => (
            <div key={i} className="bg-[#232a36] rounded-sm p-3">
              <p className="text-xs text-[#7a8396] mb-1">{g?.metric ?? '--'}</p>
              <div className="flex items-center justify-between">
                <span className="font-mono text-lg font-bold text-[#cdd1d9]">{g?.value ?? '--'}</span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(g?.trend ?? '')}
                  <span className={`text-xs font-mono capitalize ${getTrendColor(g?.trend ?? '')}`}>{g?.trend ?? '--'}</span>
                </div>
              </div>
            </div>
          ))}
          {indicators.length === 0 && <p className="text-sm text-[#7a8396] col-span-4">No growth indicator data.</p>}
        </div>
      </div>

      <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
        <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-2">Business Model</h3>
        <p className="text-sm text-[#cdd1d9] leading-relaxed">{overview?.business_model || 'Not available.'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Key Products & Services</h3>
          <div className="space-y-2">
            {products.map((p, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-[#cdd1d9]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] shrink-0" />
                <span>{p}</span>
              </div>
            ))}
            {products.length === 0 && <p className="text-sm text-[#7a8396]">No products listed.</p>}
          </div>
        </div>

        <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Milestones Timeline</h3>
          <div className="space-y-3 relative">
            <div className="absolute left-[5px] top-2 bottom-2 w-px bg-[#252d3a]" />
            {milestones.map((m, i) => (
              <div key={i} className="flex items-start gap-3 pl-0">
                <div className="w-[11px] h-[11px] rounded-full bg-[#3b82f6] border-2 border-[#151a24] shrink-0 mt-0.5 relative z-10" />
                <span className="text-sm text-[#cdd1d9]">{m}</span>
              </div>
            ))}
            {milestones.length === 0 && <p className="text-sm text-[#7a8396] pl-5">No milestones available.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function CompetitorsTab({ report }: { report: CompanyReport }) {
  const comps = report?.competitors
  const competitors = Array.isArray(comps?.competitors) ? comps.competitors : []
  const trends = Array.isArray(comps?.market_trends) ? comps.market_trends : []

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Key Competitors</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {competitors.map((c, i) => (
            <div key={i} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-sm text-[#cdd1d9]">{c?.name ?? 'Unknown'}</h4>
                {c?.industry && (
                  <span className="px-2 py-0.5 bg-[#232a36] text-[#3b82f6] text-[10px] rounded-sm border border-[#252d3a] shrink-0 ml-2">{c.industry}</span>
                )}
              </div>
              <p className="text-xs text-[#7a8396] mb-3 leading-relaxed">{c?.description ?? ''}</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#7a8396] block mb-0.5">Market Position</span>
                  <p className="text-[#cdd1d9]">{c?.market_position ?? '--'}</p>
                </div>
                <div>
                  <span className="text-[#7a8396] block mb-0.5">Key Differentiator</span>
                  <p className="text-[#cdd1d9]">{c?.key_differentiator ?? '--'}</p>
                </div>
              </div>
            </div>
          ))}
          {competitors.length === 0 && <p className="text-sm text-[#7a8396] col-span-2">No competitor data available.</p>}
        </div>
      </div>

      <div className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
        <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Market Trends</h3>
        <div className="flex flex-wrap gap-2">
          {trends.map((t, i) => (
            <span key={i} className="px-3 py-1.5 bg-[#232a36] text-[#cdd1d9] text-xs rounded-sm border border-[#252d3a] flex items-center gap-1.5">
              <HiOutlineTrendingUp className="w-3 h-3 text-[#22c55e]" />
              {t}
            </span>
          ))}
          {trends.length === 0 && <p className="text-sm text-[#7a8396]">No market trend data available.</p>}
        </div>
      </div>
    </div>
  )
}

function NewsTab({ report }: { report: CompanyReport }) {
  const newsData = report?.news
  const recentNews = Array.isArray(newsData?.recent_news) ? newsData.recent_news : []
  const fundingRounds = Array.isArray(newsData?.funding_rounds) ? newsData.funding_rounds : []

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Recent News</h3>
        <div className="space-y-2">
          {recentNews.map((n, i) => (
            <div key={i} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4 group hover:border-[#3b82f6]/30 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-[#cdd1d9] mb-1">{n?.headline ?? 'Untitled'}</h4>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    {n?.source && <span className="px-1.5 py-0.5 bg-[#232a36] text-[#3b82f6] text-[10px] rounded-sm">{n.source}</span>}
                    {n?.date && <span className="text-[10px] text-[#7a8396]">{n.date}</span>}
                  </div>
                  <p className="text-xs text-[#7a8396] leading-relaxed">{n?.snippet ?? ''}</p>
                </div>
                {n?.url && (
                  <a href={n.url} target="_blank" rel="noopener noreferrer" className="text-[#7a8396] hover:text-[#3b82f6] transition-colors shrink-0 mt-1">
                    <FiExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
          {recentNews.length === 0 && <p className="text-sm text-[#7a8396]">No recent news available.</p>}
        </div>
      </div>

      {fundingRounds.length > 0 && (
        <div>
          <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Funding Rounds</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {fundingRounds.map((fr, i) => (
              <div key={i} className="bg-[#151a24] border border-[#252d3a] rounded-sm p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-[#2563eb]/15 text-[#3b82f6] text-xs font-semibold rounded-sm">{fr?.round ?? 'Unknown'}</span>
                  <span className="font-mono text-sm font-bold text-[#22c55e]">{fr?.amount ?? '--'}</span>
                </div>
                <p className="text-xs text-[#7a8396] mb-1">{fr?.date ?? ''}</p>
                <p className="text-xs text-[#cdd1d9]">{fr?.investors ?? 'Undisclosed'}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── ErrorBoundary ────────────────────────────────────────────────────────────

class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f1219] text-[#cdd1d9]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-[#7a8396] mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-[#2563eb] text-white rounded-sm text-sm hover:bg-[#1d4ed8] transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Page() {
  const [searchQuery, setSearchQuery] = useState('')
  const [report, setReport] = useState<CompanyReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabName>('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [historyFilter, setHistoryFilter] = useState('')
  const [loadingMessage, setLoadingMessage] = useState('')
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const loadingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Rotate loading messages
  useEffect(() => {
    if (loading) {
      let idx = 0
      setLoadingMessage(LOADING_MESSAGES[0])
      loadingIntervalRef.current = setInterval(() => {
        idx = (idx + 1) % LOADING_MESSAGES.length
        setLoadingMessage(LOADING_MESSAGES[idx])
      }, 3000)
    } else {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current)
        loadingIntervalRef.current = null
      }
      setLoadingMessage('')
    }
    return () => {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current)
      }
    }
  }, [loading])

  const displayReport = useMemo(() => {
    if (showSampleData && !report) return SAMPLE_REPORT
    return report
  }, [showSampleData, report])

  const saveToHistory = useCallback((reportData: CompanyReport) => {
    const newItem: HistoryItem = {
      id: `${Date.now()}`,
      company_name: reportData?.company_name ?? 'Unknown',
      date: new Date().toISOString().split('T')[0],
      sentiment_score: reportData?.sentiment_score ?? '0',
      industry: reportData?.overview?.industry ?? 'Unknown',
      report: reportData,
    }
    setHistory(prev => {
      const updated = [newItem, ...prev].slice(0, 50)
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }, [])

  const handleResearch = useCallback(async (companyName: string) => {
    if (!companyName.trim()) return
    setLoading(true)
    setError(null)
    setReport(null)
    setActiveTab('Overview')
    setActiveAgentId(MANAGER_AGENT_ID)

    const result = await callAIAgent(
      `Research the company: ${companyName.trim()}. Provide a comprehensive intelligence report covering company overview, leadership team, social media presence, business metrics, competitors, and recent news.`,
      MANAGER_AGENT_ID
    )

    if (result.success && result?.response?.result) {
      const reportData = result.response.result as unknown as CompanyReport
      setReport(reportData)
      saveToHistory(reportData)
      setShowSampleData(false)
    } else {
      setError(result.error || 'Research failed. Please try again.')
    }

    setActiveAgentId(null)
    setLoading(false)
  }, [saveToHistory])

  const loadFromHistory = useCallback((item: HistoryItem) => {
    setReport(item.report)
    setActiveTab('Overview')
    setError(null)
    setShowSampleData(false)
    setSidebarOpen(false)
  }, [])

  const handleNewResearch = useCallback(() => {
    setReport(null)
    setError(null)
    setSearchQuery('')
    setActiveTab('Overview')
    setShowSampleData(false)
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      handleResearch(searchQuery)
    }
  }, [searchQuery, handleResearch])

  const filteredHistory = useMemo(() => {
    if (!historyFilter.trim()) return history
    const lower = historyFilter.toLowerCase()
    return history.filter(h => (h?.company_name ?? '').toLowerCase().includes(lower) || (h?.industry ?? '').toLowerCase().includes(lower))
  }, [history, historyFilter])

  const renderTabContent = useCallback(() => {
    if (!displayReport) return null
    switch (activeTab) {
      case 'Overview': return <OverviewTab report={displayReport} />
      case 'Leadership': return <LeadershipTab report={displayReport} />
      case 'Social Media': return <SocialMediaTab report={displayReport} />
      case 'Business Metrics': return <BusinessMetricsTab report={displayReport} />
      case 'Competitors': return <CompetitorsTab report={displayReport} />
      case 'News': return <NewsTab report={displayReport} />
      default: return null
    }
  }, [activeTab, displayReport])

  return (
    <PageErrorBoundary>
      <div className="min-h-screen bg-[#0f1219] text-[#cdd1d9] font-sans flex">

        {/* Sidebar Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={`fixed top-0 left-0 h-full w-72 bg-[#111827] border-r border-[#1f2937] z-40 flex flex-col transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>
          <div className="p-4 border-b border-[#1f2937] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <FiClock className="w-4 h-4 text-[#7a8396]" />
              <span className="text-sm font-semibold text-[#cdd1d9]">Research History</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#7a8396] hover:text-[#cdd1d9] transition-colors">
              <FiX className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 border-b border-[#1f2937] shrink-0">
            <div className="relative">
              <FiFilter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7a8396]" />
              <input
                type="text"
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
                placeholder="Filter history..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#232a36] border border-[#252d3a] rounded-sm text-xs text-[#cdd1d9] placeholder-[#7a8396] focus:outline-none focus:border-[#2563eb]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredHistory.length === 0 ? (
              <div className="p-6 text-center">
                <FiSearch className="w-6 h-6 text-[#252d3a] mx-auto mb-2" />
                <p className="text-xs text-[#7a8396]">No research history yet.</p>
              </div>
            ) : (
              <div className="p-2 space-y-0.5">
                {filteredHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => loadFromHistory(item)}
                    className="w-full text-left p-2.5 rounded-sm hover:bg-[#232a36] transition-colors group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#cdd1d9] group-hover:text-white truncate">{item?.company_name ?? 'Unknown'}</span>
                      <FiChevronRight className="w-3 h-3 text-[#7a8396] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-1" />
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-[#7a8396]">{item?.date ?? ''}</span>
                      {item?.industry && <span className="text-[10px] text-[#7a8396] truncate">{item.industry}</span>}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Agent Status */}
          <div className="p-3 border-t border-[#1f2937] shrink-0">
            <div className="bg-[#232a36] rounded-sm p-3">
              <div className="flex items-center gap-2 mb-1.5">
                <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId ? 'bg-[#22c55e] animate-pulse' : 'bg-[#7a8396]'}`} />
                <span className="text-[10px] text-[#7a8396] uppercase tracking-wider">Agent Status</span>
              </div>
              <p className="text-xs text-[#cdd1d9] font-medium">Company Intelligence Manager</p>
              <p className="text-[10px] text-[#7a8396] mt-0.5 font-mono">Coordinates 4 sub-agents</p>
              <p className="text-[10px] text-[#7a8396] mt-0.5 font-mono truncate">ID: {MANAGER_AGENT_ID}</p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Header */}
          <header className="h-12 border-b border-[#252d3a] bg-[#111827] flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden text-[#7a8396] hover:text-[#cdd1d9] transition-colors">
                <FiMenu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <FiBarChart2 className="w-5 h-5 text-[#2563eb]" />
                <span className="font-semibold text-sm text-[#cdd1d9]">CompanyScope</span>
                <span className="text-[10px] text-[#7a8396] hidden sm:inline">Intelligence Dashboard</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[#7a8396] uppercase tracking-wider hidden sm:inline">Sample Data</span>
              <button
                onClick={() => setShowSampleData(prev => !prev)}
                className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${showSampleData ? 'bg-[#2563eb]' : 'bg-[#2a3040]'}`}
                aria-label="Toggle sample data"
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${showSampleData ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto">

            {/* Search View */}
            {!displayReport && !loading && !error && (
              <div className="flex flex-col items-center justify-start pt-[12vh] px-4">
                <div className="w-full max-w-xl">
                  <div className="text-center mb-8">
                    <FiBarChart2 className="w-10 h-10 text-[#2563eb] mx-auto mb-3" />
                    <h1 className="text-2xl font-bold text-[#cdd1d9] mb-2">Company Intelligence</h1>
                    <p className="text-sm text-[#7a8396] max-w-md mx-auto">Research any company for a comprehensive intelligence report covering leadership, social media, competitors, and more.</p>
                  </div>

                  <div className="relative mb-4">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7a8396]" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Enter company name..."
                      className="w-full pl-12 pr-4 py-3.5 bg-[#151a24] border border-[#252d3a] rounded-sm text-sm text-[#cdd1d9] placeholder-[#7a8396] focus:outline-none focus:border-[#2563eb] transition-colors"
                    />
                  </div>

                  <button
                    onClick={() => handleResearch(searchQuery)}
                    disabled={!searchQuery.trim()}
                    className="w-full py-3 bg-[#2563eb] text-white text-sm font-semibold rounded-sm hover:bg-[#1d4ed8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Research Company
                  </button>

                  {history.length > 0 && (
                    <div className="mt-10">
                      <h3 className="text-[10px] text-[#7a8396] uppercase tracking-wider mb-3">Recent Research</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {history.slice(0, 4).map((item) => (
                          <button
                            key={item.id}
                            onClick={() => loadFromHistory(item)}
                            className="text-left bg-[#151a24] border border-[#252d3a] rounded-sm p-3 hover:border-[#3b82f6]/40 transition-colors group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-[#cdd1d9] truncate">{item?.company_name ?? 'Unknown'}</span>
                              <FiChevronRight className="w-3.5 h-3.5 text-[#7a8396] group-hover:text-[#3b82f6] shrink-0" />
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-[#7a8396]">{item?.date ?? ''}</span>
                              {item?.industry && (
                                <span className="px-1.5 py-0.5 bg-[#232a36] text-[10px] text-[#7a8396] rounded-sm">{item.industry}</span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {history.length === 0 && (
                    <div className="mt-12 text-center">
                      <FiSearch className="w-8 h-8 text-[#252d3a] mx-auto mb-2" />
                      <p className="text-xs text-[#7a8396]">Start your first company research</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="p-6 max-w-5xl mx-auto">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-6 h-6 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin" />
                  <div>
                    <p className="text-sm font-semibold text-[#cdd1d9]">Researching {searchQuery || 'company'}...</p>
                    <p className="text-xs text-[#7a8396]">{loadingMessage}</p>
                  </div>
                </div>
                <SkeletonLoader />
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="flex flex-col items-center justify-center pt-[15vh] px-4">
                <div className="bg-[#151a24] border border-[#ef4444]/30 rounded-sm p-6 max-w-md w-full text-center">
                  <FiAlertCircle className="w-8 h-8 text-[#ef4444] mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-[#cdd1d9] mb-2">Research Failed</h3>
                  <p className="text-xs text-[#7a8396] mb-4">{error}</p>
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => handleResearch(searchQuery)}
                      className="px-4 py-2 bg-[#2563eb] text-white text-xs font-semibold rounded-sm hover:bg-[#1d4ed8] transition-colors flex items-center gap-1.5"
                    >
                      <FiRefreshCw className="w-3 h-3" />
                      Retry
                    </button>
                    <button
                      onClick={handleNewResearch}
                      className="px-4 py-2 bg-[#232a36] text-[#cdd1d9] text-xs rounded-sm hover:bg-[#2a3040] transition-colors"
                    >
                      New Search
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Report View */}
            {displayReport && !loading && (
              <div className="max-w-6xl mx-auto p-4 md:p-6">
                {/* Report Header */}
                <div className="mb-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-xl font-bold text-[#cdd1d9]">{displayReport?.company_name ?? 'Unknown Company'}</h1>
                      {displayReport?.overview?.industry && (
                        <span className="px-2.5 py-0.5 bg-[#2563eb]/15 text-[#3b82f6] text-xs font-medium rounded-sm">{displayReport.overview.industry}</span>
                      )}
                    </div>
                    <button
                      onClick={handleNewResearch}
                      className="px-3 py-1.5 bg-[#232a36] text-[#cdd1d9] text-xs rounded-sm hover:bg-[#2a3040] border border-[#252d3a] transition-colors shrink-0 flex items-center gap-1.5"
                    >
                      <FiSearch className="w-3 h-3" />
                      New Research
                    </button>
                  </div>
                  {displayReport?.summary && (
                    <p className="text-sm text-[#7a8396] leading-relaxed max-w-4xl">{displayReport.summary}</p>
                  )}
                </div>

                {/* Tab Navigation */}
                <div className="mb-5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                  <div className="flex gap-1 min-w-max">
                    {TABS.map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${activeTab === tab ? 'bg-[#2563eb] text-white' : 'bg-[#232a36] text-[#7a8396] hover:text-[#cdd1d9] hover:bg-[#2a3040]'}`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab Content */}
                <div className="pb-8">
                  {renderTabContent()}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </PageErrorBoundary>
  )
}
