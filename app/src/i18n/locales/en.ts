import type { MessageSchema } from '../types'

const en: MessageSchema = {
  nav: {
    home: 'Home',
    about: 'About',
    projects: 'Projects',
    contact: 'Contact',
    mainLabel: 'Main navigation',
    menu: 'Menu',
  },
  landing: {
    title: 'Welcome',
    subtitle: 'Discover my projects and get in touch.',
    logoAlt: 'Animated michaelschreiber.net logo as a connected IT network',
    scrollToProjects: 'Scroll to “Projects”',
  },
  projects: {
    title: 'Projects',
    subtitle: 'A selection of my current work',
    projectTitleAhgKompass: 'AHG Kompass',
    projectDescriptionAhgKompass:
      'AHG Kompass is an app for Zinzino partners. It gives the partners interactive access to the AHG knowledge: using the Gemini Live API, they talk with the assistant about this knowledge by text or voice.',
    projectTitle: 'myStandby',
    projectDescription: 'An Android app for managing on-call duties, developed with Kotlin',
    projectLinkText: 'View on Play Store',
    projectTitleMichaelSchreiberNet: 'michaelschreiber.net',
    projectDescriptionMichaelSchreiberNet: 'A Vue application that lists my personal projects.',
    projectLinkTextGithub: 'View on GitHub',
    projectTitleMyStandbyLandingPage: 'myStandby – LandingPage',
    projectDescriptionMyStandbyLandingPage: 'A Vue application serving as the landing page for my app myStandby.',
    projectLinkTextWebsite: 'Visit website',
    screenshotMacbookAlt: 'Home page of michaelschreiber.net shown on a MacBook',
    screenshotPhoneAlt: 'Home page of michaelschreiber.net shown on a smartphone',
    screenshotMyStandbyDeskAlt:
      'myStandby on a smartphone in a charging stand on a desk, showing a flip clock and a photo stack',
    screenshotMyStandbyBedroomAlt: 'myStandby on a smartphone on a bedside table at night, showing the time and date',
    screenshotMyStandbyKitchenAlt:
      'myStandby on a smartphone in a charging stand on a kitchen counter, showing a photo stack',
    screenshotMyStandbyLockScreenAlt: 'myStandby lock screen widget showing the time and next task',
    screenshotMyStandbyCalendarAlt: 'myStandby calendar view with appointments and a month overview',
    screenshotMyStandbyLockScreenCloseUpAlt: 'Close-up of the myStandby lock screen widget',
    screenshotMyStandbyLandingMacbookAlt: 'myStandby landing page shown on a MacBook',
    screenshotMyStandbyLandingPhoneAlt: 'myStandby landing page shown on a smartphone',
    screenshotAhgKompassPhoneAlt:
      "AHG Kompass on a smartphone: a woman in an armchair asks a question in the chat and reads the assistant's answer",
    screenshotAhgKompassTabletAlt:
      'AHG Kompass chat screen on a tablet, held by a woman in an armchair in front of a fireplace',
    screenshotAhgKompassMacbookAlt: 'AHG Kompass chat screen in the browser on a MacBook on a wooden desk',
    galleryLabel: 'Image gallery: {title}',
    showAll: 'Show all projects',
    showLess: 'Show less',
  },
  contact: {
    title: 'Contact',
    subtitle: "Let's get in touch",
    form: {
      name: 'Name',
      namePlaceholder: 'Your name',
      email: 'Email',
      emailPlaceholder: "your.email{'@'}example.com",
      message: 'Message',
      messagePlaceholder: 'Your message',
      submit: 'Send Message',
      submitting: 'Sending...',
      successMessage: 'Thank you for your message! I will get back to you soon.',
      errorMessage: 'There was a problem sending the message. Please try again.',
    },
  },
  about: {
    title: 'About Me',
    subtitle: 'An overview of me and my career milestones',
    businessCard: {
      name: 'Michael Schreiber',
      role: 'Senior Software Engineer',
      email: 'Email',
      phone: 'Phone',
      github: 'GitHub Profile',
      linkedin: 'LinkedIn Profile',
      facebook: 'Facebook Profile',
      instagram: 'Instagram Profile',
      avatarAlt: 'Profile picture of Michael Schreiber',
    },
    timeline: {
      title: 'Professional Experience',
      showMore: 'Show more',
      showLess: 'Show less',
      entries: {
        mercedesBenz: {
          date: 'April 2022 – present',
          company: 'Mercedes-Benz Tech Innovation',
          role: 'Senior Software Engineer',
        },
        daimlerTssSenior: {
          date: 'May 2018 – March 2022',
          company: 'Daimler TSS GmbH',
          role: 'Senior Software Engineer',
        },
        daimlerTssConsultant: {
          date: 'November 2015 – April 2018',
          company: 'Daimler TSS GmbH',
          role: 'Mobile Consultant',
        },
        daimlerWerkstudent: {
          date: 'March 2012 – October 2015',
          company: 'Daimler AG',
          role: 'Working Student (App Development)',
        },
        uniUlm: {
          date: 'October 2013 – October 2015',
          company: 'University of Ulm',
          role: 'Computer Science',
        },
        hsUlm: {
          date: 'October 2010 – August 2013',
          company: 'Ulm University of Applied Sciences',
          role: 'Computer Engineering',
        },
        toUlm: {
          date: 'September 2008 – July 2010',
          company: 'Technische Oberschule Ulm',
          role: '\n' + 'Subject-specific university entrance qualification',
        },
        asys: {
          date: 'September 2005 – July 2008',
          company: 'ASYS GmbH',
          role: 'Apprenticeship: Mechatronics Technician for Automation Systems',
        },
      },
    },
  },
}

export default en
