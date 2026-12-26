import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Select Required Reason APIs or paste SDK XMLs',
    body: 'Use checkboxes and popular SDK presets (Firebase, Sentry, Stripe) OR switch to Paste & Merge to combine third-party SDK .xcprivacy manifests.',
  },
  {
    title: 'Validate reason codes & App Privacy Nutrition flags',
    body: 'Catch missing or invalid Apple ITMS-91053 reason codes, set NSPrivacyTracking, and verify NSPrivacyCollectedDataTypes before archiving.',
  },
  {
    title: 'Copy or download PrivacyInfo.xcprivacy',
    body: 'Download valid Apple XML Property List formatting ready to drop into Xcode.',
  },
]

export const PRIVACY_INTRO =
  'Generate and merge Apple PrivacyInfo.xcprivacy property lists offline without hand-editing archaic XML dictionaries.'

export const PRIVACY_POINTS = [
  'Supports Required Reason APIs (CA92.1, C617.1, 35F9.1, E174.1, etc.) plus App Store data nutrition types',
  'Built-in Multi-Manifest Merger deduplicates overlapping SDK reason codes cleanly',
  'Validates invalid/empty reason arrays before App Store Connect rejects your binary with ITMS-91053',
  'Runs 100% in browser memory with zero project telemetry',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does App Store Connect reject builds with ITMS-91053?',
    answer:
      'Apple requires declared reasons in PrivacyInfo.xcprivacy whenever your app or an embedded third-party SDK invokes fingerprinting-sensitive APIs such as NSUserDefaults, file timestamps, disk space, or system boot time.',
  },
  {
    question: 'Can I combine separate PrivacyInfo.xcprivacy files from Firebase, Sentry, and my own app?',
    answer:
      'Yes. Switch to the "Paste & Merge SDKs" tab, paste two or more XML plists separated by blank lines or sections, and the merger deduplicates matching API categories and reason codes automatically.',
  },
  {
    question: 'Where do I place the downloaded PrivacyInfo.xcprivacy file in Xcode?',
    answer:
      'Add PrivacyInfo.xcprivacy to your app target root in Xcode and ensure Target Membership is checked for your main app target.',
  },
]
