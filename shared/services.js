const s = (slug, title, short, icon, intro, problems, offer, features) => ({ slug, title, short, icon, intro, problems, offer, features });

export const services = [
  s('web-development','Web Development','Responsive, fast websites built around your goals.','code',
    'We build websites that load quickly, read well on every screen and give visitors a clear next step.',
    ['An outdated site that no longer represents you','Pages that break or feel cramped on phones','No clear way for visitors to get in touch'],
    ['Business and organisation websites','Landing pages','Redesigns of existing websites'],
    ['Responsive layouts','Search-friendly foundations','Accessible navigation','Maintainable code']),
  s('mobile-app-development','Mobile App Development','Mobile apps built around how people use your service.','mobile',
    'We help shape and build mobile applications with clear flows, practical features and a reliable experience across supported devices.',
    ['A service that needs to be easier to use on the go','Manual processes that could work better in an app','An app idea that needs a clear first version'],
    ['Mobile app planning and scoping','App interface and core flows','Mobile app MVP development'],
    ['Platform and device-aware layouts','Clear navigation and useful feedback','Integrations agreed during scoping','Testing and handover']),
  s('seo','SEO','Improve your site’s search visibility with practical SEO.','search',
    'We improve how search engines understand your website through focused technical and on-page SEO. Search rankings depend on many factors and cannot be guaranteed.',
    ['Your pages are difficult to find through search','Page titles and descriptions need improvement','Your site needs a clearer search-friendly structure'],
    ['SEO review and prioritized recommendations','Keyword and search-intent research','On-page titles, descriptions and headings','Technical SEO improvements within the agreed scope'],
    ['Recommendations based on your site and goals','Clear, measurable work items','Search-friendly page structure','No guaranteed rankings or traffic claims']),
  s('3d-modelling','3D Modeling','3D models and visuals that bring ideas to life.','cube',
    'We create 3D models and visualisations that help people understand form, space and detail.',
    ['Ideas that are hard to explain with flat drawings','A product or concept with no photography yet','Presentations that need clearer visuals'],
    ['3D models','Rendered visualisations','Visual assets for presentations and the web'],
    ['Built from your references','Review rounds agreed per project','Output formats agreed up front']),
  s('academic-project-development','College Projects','Guidance and development support for college projects.','cap',
    'We support students and institutions with planning, building and understanding technical projects, within the academic rules that apply to them.',
    ['An idea without a clear technical plan','Getting stuck during implementation','Difficulty structuring and presenting the work'],
    ['Project scoping and planning','Development support and mentoring','Help documenting and explaining the build'],
    ['Explanations alongside the work','Scope matched to your level','Respect for your institution’s integrity policy']),
  s('game-development','Game Development','Interactive games shaped around your concept and audience.','game',
    'We help turn game ideas into playable experiences, from defining the core loop to building a focused prototype or small game.',
    ['A game concept that needs a playable prototype','A mechanic that needs testing and refinement','An interactive experience that needs a clear scope'],
    ['Game concept and feature scoping','Playable prototypes','Small-scope game development'],
    ['Core mechanics built around the concept','Iterative testing and refinement','Art and platform scope agreed up front','Clear project milestones'])
];

export const approach = [
  ['Discover','We listen to your goals, audience and constraints.'],
  ['Plan','We agree on scope, priorities and how we will communicate.'],
  ['Design','We shape structure and interface, and refine with your feedback.'],
  ['Develop','We build in reviewable stages.'],
  ['Deliver','We test, hand over and explain what you are receiving.'],
  ['Support','We discuss fixes, changes and next steps as agreed for your project.']
];

export const reasons = [
  ['Quality-focused development','Clean, maintainable work that is tested before handover.'],
  ['User-centred design','Decisions start with the people who will use the result.'],
  ['Creative problem-solving','We look for the approach that fits the problem, not a template.'],
  ['Transparent communication','You know what is happening and what needs your input.'],
  ['Attention to detail','Spacing, states and edge cases get real care.'],
  ['Reliable project delivery','Scope and milestones are agreed before work begins.']
];

const f = (category, q, a, confirm) => ({ category, q, a, confirm: !!confirm });
export const faqs = [
  f('General Questions','What does Eridanus Technology do?','We focus on web development, mobile app development, SEO, 3D modeling, college project support and game development.'),
  f('Company Information','Who do you work with?','Small businesses, startups and entrepreneurs, students, educational institutions, and other individuals or organisations looking for digital solutions.'),
  f('Services','Can I combine more than one service?','Yes, describe everything you need in your enquiry and we will discuss the scope with you.'),
  f('Project Development','How does a project start?','Send us an enquiry describing your idea. We begin with discovery, then plan the scope before design and development.'),
  f('Pricing and Payments','How much does a project cost?','Cost depends on scope. Payment terms are still being finalised for publication, so please ask us directly.',true),
  f('Delivery and Timelines','How long will my project take?','Timelines depend on scope and are discussed for each project.',true),
  f('Revisions and Maintenance','Are revisions and maintenance included?','Please confirm revision rounds and maintenance with us before work begins.',true),
  f('Communication and Support','How do I contact you?','Use the enquiry form on the Contact page.')
];
