import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Filter, Search, Sparkles, X } from 'lucide-react'
import { useDebounce } from '../../hooks/useDebounce'
import { isSupabaseConfigured } from '../../lib/supabase'
import {
  exploreSkills,
  getCategories,
  getDistinctUniversities,
} from '../../services/skillsService'
import {
  AVAILABILITY_OPTIONS,
  EXCHANGE_TYPES,
  SKILL_LEVELS,
  TEACHING_METHODS,
  type AvailabilityOption,
  type ExchangeType,
  type SkillLevel,
  type TeachingMethod,
} from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { CardSkeleton, EmptyState, ErrorBanner } from '../../components/common/Feedback'
import { SkillCard } from '../../components/skills/SkillCard'

const PAGE_SIZE = 9

export function ExploreSkillsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryId = searchParams.get('category') ?? ''

  const [searchInput, setSearchInput] = useState(searchParams.get('q') ?? '')
  const [level, setLevel] = useState<SkillLevel | ''>('')
  const [method, setMethod] = useState<TeachingMethod | ''>('')
  const [university, setUniversity] = useState('')
  const [availability, setAvailability] = useState<AvailabilityOption | ''>('')
  const [exchangeType, setExchangeType] = useState<ExchangeType | ''>('')
  const [sort, setSort] = useState<'latest' | 'relevant'>('latest')
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const debouncedSearch = useDebounce(searchInput, 350)

  const { data: categories = [] } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: getCategories,
    enabled: isSupabaseConfigured,
  })

  const { data: universities = [] } = useQuery({
    queryKey: ['distinct-universities'],
    queryFn: getDistinctUniversities,
    enabled: isSupabaseConfigured,
  })

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [
      'explore-skills',
      debouncedSearch,
      categoryId,
      level,
      method,
      university,
      availability,
      exchangeType,
      sort,
      page,
    ],
    queryFn: () =>
      exploreSkills({
        search: debouncedSearch,
        categoryId,
        level,
        method,
        university,
        availability,
        exchangeType,
        sort,
        page,
        pageSize: PAGE_SIZE,
      }),
    enabled: isSupabaseConfigured,
  })

  const skills = data?.skills ?? []
  const totalCount = data?.totalCount ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  const hasActiveFilters = Boolean(
    searchInput ||
      categoryId ||
      level ||
      method ||
      university ||
      availability ||
      exchangeType
  )

  function handleClearFilters() {
    setSearchInput('')
    setLevel('')
    setMethod('')
    setUniversity('')
    setAvailability('')
    setExchangeType('')
    setSort('latest')
    setPage(1)
    setSearchParams({})
  }

  function handleCategoryChange(val: string) {
    setPage(1)
    if (val) {
      setSearchParams({ category: val })
    } else {
      setSearchParams({})
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="indigo">Campus Skill Marketplace</Badge>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Explore Skills to Learn
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Search peer-taught skills across universities—from Python and Figma to Public Speaking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Sort skills"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as 'latest' | 'relevant')
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="latest">Sort: Latest</option>
            <option value="relevant">Sort: Most Relevant</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="lg:hidden"
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      {/* Search Bar & Filters */}
      <div className="mt-7 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(1)
              }}
              placeholder="Search by skill title, topic, or teacher name..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>
          {hasActiveFilters && (
            <Button variant="outline" onClick={handleClearFilters}>
              <X className="h-4 w-4" />
              Clear Filters
            </Button>
          )}
        </div>

        <div
          className={`mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-6 ${
            filtersOpen ? 'grid' : 'hidden lg:grid'
          }`}
        >
          <select
            aria-label="Filter by category"
            value={categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by skill level"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value as SkillLevel | '')
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Levels</option>
            {SKILL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by teaching method"
            value={method}
            onChange={(e) => {
              setMethod(e.target.value as TeachingMethod | '')
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Any Method</option>
            {TEACHING_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by university"
            value={university}
            onChange={(e) => {
              setUniversity(e.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Universities</option>
            {universities.map((uni) => (
              <option key={uni} value={uni}>
                {uni}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by availability"
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value as AvailabilityOption | '')
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Any Availability</option>
            {AVAILABILITY_OPTIONS.map((av) => (
              <option key={av} value={av}>
                {av}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by exchange type"
            value={exchangeType}
            onChange={(e) => {
              setExchangeType(e.target.value as ExchangeType | '')
              setPage(1)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Free &amp; Skill Exchange</option>
            {EXCHANGE_TYPES.map((ex) => (
              <option key={ex} value={ex}>
                {ex}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
        <p>
          Showing <span className="font-semibold text-slate-800">{skills.length}</span> of{' '}
          <span className="font-semibold text-slate-800">{totalCount}</span> published skills
        </p>
      </div>

      {/* Results Grid */}
      <div className="mt-4">
        {error ? (
          <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
        ) : isLoading ? (
          <CardSkeleton count={6} />
        ) : skills.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="No matching skills found"
            description="Try adjusting your search keywords or clearing some filters to explore more skills."
            action={
              hasActiveFilters ? (
                <Button variant="outline" onClick={handleClearFilters}>
                  Clear All Filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="px-3 text-xs font-semibold text-slate-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
