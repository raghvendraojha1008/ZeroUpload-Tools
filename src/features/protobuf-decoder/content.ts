import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste Hex or Base64 Protobuf bytes',
    body: 'Paste raw Protocol Buffers wire bytes in Hex (e.g. 08 96 01 12 07 ...) or Base64 / URL-safe Base64.',
  },
  {
    title: 'Inspect decoded field numbers, wire types & nested messages',
    body: 'Without needing a .proto file, the decoder parses varints, 32/64-bit values, UTF-8 strings, and recursively nested sub-messages into readable JSON.',
  },
]

export const PRIVACY_INTRO =
  'gRPC and Protobuf payloads captured from production logs or mobile apps frequently contain user IDs, session tokens, and proprietary schemas.'

export const PRIVACY_POINTS = [
  'Binary varint and wire-type decoding executes 100% locally in JavaScript.',
  'Zero server uploads — safe for production gRPC captures.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How can it decode Protobuf without a .proto schema?',
    answer:
      'Every Protobuf field is prefixed by a varint tag encoding the field number and wire type (varint, 64-bit, length-delimited, 32-bit). For length-delimited fields, the decoder checks if the bytes form a valid nested Protobuf message or printable UTF-8 text.',
  },
]
