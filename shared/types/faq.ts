/** A question/answer pair shown in the FAQ accordion (and its JSON-LD) */
export interface Faq {
  id: number
  question: string
  answer: string
}

/** The admin panel's fixed groups, e.g. "dining" or "policies" */
export interface FaqGroup {
  slug: string
  name: string
  faqs: Faq[]
}

export interface FaqGroupsResponse {
  /** Only groups that have questions */
  groups: FaqGroup[]
}

export interface FaqGroupResponse {
  group: FaqGroup
}
