import type { Dictionary } from './vi'

export const en: Dictionary = {
  // Navigation
  nav: {
    home: 'Home',
    categories: 'Categories',
    about: 'About',
    contact: 'Contact',
    search: 'Search',
    switchTheme: 'Switch Theme',
    selectLanguage: 'Select Language',
  },

  // Contact dropdown / modal
  contact: {
    title: 'Contact Information & Support',
    phone: 'Hotline',
    email: 'Email Support',
    officeHours: 'Working Hours',
    address: 'Office Address',
    directAdvice: 'Direct Consultation',
    certifiedQuality: 'Confidentiality & Highest Legal Standards',
    viewAllCategories: 'View all categories',
    legalTopics: 'Legal Practice Areas',
  },

  // Home & Blog list
  home: {
    latestArticles: 'Latest Articles',
    noArticlesFound: 'No articles published in English yet.',
    readMore: 'Read More',
    publishedOn: 'Published on',
    allArticles: 'All Articles',
    searchPlaceholder: 'Search articles...',
    tagCounts: 'Topic Tags',
    all: 'All',
    filter: 'Filter',
    minRead: 'min read',
    legalCategories: 'Legal Categories',
  },

  // Detail post
  post: {
    backToBlog: '← Back to all articles',
    publishedBy: 'Attorney in Charge',
    views: 'views',
    legalDocs: 'Referenced Legal Documents',
    previousArticle: 'Previous Article',
    nextArticle: 'Next Article',
    share: 'Share Article',
    tableOfContents: 'Table of Contents',
    readInEnglish: 'Read this article in English 🇬🇧',
    readInVietnamese: 'Đọc bài viết bằng Tiếng Việt 🇻🇳',
    notTranslatedNotice:
      'An English translation is not yet available for this article. Showing the original Vietnamese version.',
  },

  // Categories
  categories: {
    title: 'Legal Practice Areas',
    allCategories: 'All Categories',
    articlesCount: 'articles',
    noCategoriesFound: 'No categories found.',
  },

  // Pagination
  pagination: {
    previous: 'Previous',
    next: 'Next',
    pageOf: 'Page {current} of {total}',
  },

  // Footer
  footer: {
    aboutTitle: 'About The Law Firm',
    categoriesTitle: 'Legal Categories',
    contactTitle: 'Contact Information',
    allRightsReserved: 'All rights reserved.',
    designedWith: 'Built with the highest professional legal standards.',
  },
}
