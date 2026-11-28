/**
 * Application Configuration & Service Feature Flags
 */

const chatbotFlag = process.env.FEATURES_CHATBOT_ENABLED !== 'false' && process.env.FEATURE_CHATBOT_ENABLED !== 'false';
const readinessFlag = process.env.FEATURES_READINESS_CHECK_ENABLED !== 'false' && process.env.FEATURE_READINESS_CHECK_ENABLED !== 'false';
const previewBanner = process.env.SHOW_LOCAL_PREVIEW_BANNER === 'true' || process.env.FEATURES_LOCAL_PREVIEW_BANNER === 'true';

module.exports = {
  siteUrl: (process.env.SITE_URL || process.env.PUBLIC_SITE_URL || 'https://popcornmaths.com').replace(/\/+$/, ''),
  testimonials: {
    enabled: false
  },
  // Feature flag structure
  features: {
    chatbot: {
      enabled: chatbotFlag
    },
    readinessCheck: {
      enabled: readinessFlag
    },
    localPreviewBanner: previewBanner
  },
  // Direct shortcuts
  chatbotEnabled: chatbotFlag,
  readinessCheckEnabled: readinessFlag,
  localPreviewBanner: previewBanner,

  // Stage 5 Service Function Toggles
  popcornLocationDirectory: true,
  popcornGameMultiLevel: true,
  conciergeReadinessSurvey: true,
  tutoringPrintableChecklist: true,
  faultInjectionEnabled: process.env.FAULT_INJECTION_ENABLED === 'true',

  // Swappable Mascot Asset Configuration (SVGs remain default unless configured or approved assets are active)
  mascots: {
    guide: {
      // Set GUIDE_MASCOT_IMAGE_PATH or GUIDE_MASCOT_EXPRESSIONS_DIR to override the default Teacher Cassie artwork.
      imagePath: process.env.GUIDE_MASCOT_IMAGE_PATH || (process.env.GUIDE_MASCOT_EXPRESSIONS_DIR
        ? `${process.env.GUIDE_MASCOT_EXPRESSIONS_DIR.replace(/\/+$/, '')}/guide-neutral.jpg`
        : '/assets/mascots/cassie.png'),
      expressions: process.env.GUIDE_MASCOT_EXPRESSIONS_DIR
        ? {
            neutral: `${process.env.GUIDE_MASCOT_EXPRESSIONS_DIR.replace(/\/+$/, '')}/guide-neutral.jpg`,
            happy: `${process.env.GUIDE_MASCOT_EXPRESSIONS_DIR.replace(/\/+$/, '')}/guide-happy.jpg`,
            thinking: `${process.env.GUIDE_MASCOT_EXPRESSIONS_DIR.replace(/\/+$/, '')}/guide-thinking.jpg`,
            celebrating: `${process.env.GUIDE_MASCOT_EXPRESSIONS_DIR.replace(/\/+$/, '')}/guide-celebrating.jpg`
          }
        : {
            neutral: '/assets/mascots/cassie.png',
            chat: '/assets/mascots/cassie-chat.png',
            happy: '/assets/mascots/cassie.png',
            heroLoop: '/assets/mascots/Animate_mascot_image_loop.webp',
            pointing: '/assets/mascots/Teacher_pointing_in_direction.webp',
            pointingRight: '/assets/mascots/pointing_right.png',
            explaining: '/assets/mascots/Teacher_explaining_lesson.webp',
            teaching: '/assets/mascots/teaching.png',
            thinking: '/assets/mascots/teaching.png',
            celebrating: '/assets/mascots/Animate_mascot_celebrating.webp',
            celebratingStill: '/assets/mascots/celebration.png',
            tryAgain: '/assets/mascots/try_again.png'
          },
      stills: process.env.GUIDE_MASCOT_EXPRESSIONS_DIR
        ? null
        : {
            heroLoop: '/assets/mascots/cassie.png',
            pointing: '/assets/mascots/pointing_right.png',
            explaining: '/assets/mascots/teaching.png',
            celebrating: '/assets/mascots/celebration.png'
          },
      alt: 'Teacher Cassie — Tutor Time Guide'
    },
    bucket: {
      // Set BUCKET_MASCOT_IMAGE_PATH (e.g. '/assets/mascots/popcorn-bucket.png') for illustrated
      // Popcorn Bucket artwork only (never use photos of Teacher Cassie for the bucket mascot).
      imagePath: process.env.BUCKET_MASCOT_IMAGE_PATH || null,
      expressions: null,
      alt: 'Popcorn Math bucket character mascot'
    }
  }
};
