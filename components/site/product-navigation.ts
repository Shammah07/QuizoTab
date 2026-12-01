export type ProductMenu = { title: string; groups: { heading: string; links: { label: string; href: string; description?: string }[] }[] };

export const audiences = [
  {
    "id": "schools",
    "title": "Schools",
    "body": "Run a classroom quiz by PIN, then discuss the answers together."
  },
  {
    "id": "colleges",
    "title": "Colleges and universities",
    "body": "Bring departments together for a league or knockout tournament."
  },
  {
    "id": "educators",
    "title": "Teachers and educators",
    "body": "Write questions in the quiz editor and host a live knowledge check."
  },
  {
    "id": "academic",
    "title": "Academic competitions",
    "body": "Organize teams, rounds and rooms for an inter-school competition."
  },
  {
    "id": "institutes",
    "title": "Training institutions",
    "body": "Use a short quiz to revisit the material at the end of a workshop."
  },
  {
    "id": "training",
    "title": "Corporate training",
    "body": "Check understanding after a presentation with a live quiz."
  },
  {
    "id": "onboarding",
    "title": "Employee onboarding",
    "body": "Introduce a new team to workplace procedures through questions and discussion."
  },
  {
    "id": "teams",
    "title": "Team building",
    "body": "Share a game PIN and bring colleagues into the same quiz."
  },
  {
    "id": "competitions",
    "title": "Corporate competitions",
    "body": "Run an interdepartmental competition with teams and official standings."
  },
  {
    "id": "events",
    "title": "Events and conferences",
    "body": "Invite an audience to answer on their phones while the host runs the session."
  },
  {
    "id": "assessments",
    "title": "Organizational assessments",
    "body": "Use quiz results to start a discussion about topics that need more practice."
  }
];

export const productMenus: ProductMenu[] = [
  {
    "title": "Host",
    "groups": [
      {
        "heading": "",
        "links": [
          {
            "label": "Host a live quiz",
            "href": "/quiz"
          },
          {
            "label": "Create a quiz",
            "href": "/quiz/new"
          },
          {
            "label": "Host a tournament",
            "href": "/host/new"
          },
          {
            "label": "Manage activities",
            "href": "/host"
          }
        ]
      }
    ]
  },
  {
    "title": "Features",
    "groups": [
      {
        "heading": "Create and engage",
        "links": [
          {
            "label": "Interactive quizzes",
            "href": "/quiz/explore",
            "description": "Explore public quizzes and try solo practice."
          },
          {
            "label": "Live sessions",
            "href": "/play",
            "description": "Join a host with a game PIN."
          },
          {
            "label": "Quiz creation",
            "href": "/quiz/new",
            "description": "Write questions for your next session."
          }
        ]
      },
      {
        "heading": "Compete and manage",
        "links": [
          {
            "label": "Competition formats",
            "href": "/#steps",
            "description": "Plan league, Swiss and knockout rounds."
          },
          {
            "label": "Rooms and officials",
            "href": "/#demo",
            "description": "Follow a score from judge to reviewer."
          }
        ]
      },
      {
        "heading": "Track and observe",
        "links": [
          {
            "label": "Live leaderboards",
            "href": "/#top",
            "description": "Try the sample scoreboard."
          },
          {
            "label": "Spectator standings",
            "href": "/host/t",
            "description": "Find shared tournaments and official results."
          }
        ]
      }
    ]
  },
  {
    "title": "Tournaments",
    "groups": [
      {
        "heading": "",
        "links": [
          {
            "label": "Host a tournament",
            "href": "/host/new"
          },
          {
            "label": "See how it works",
            "href": "/#steps"
          }
        ]
      }
    ]
  },
  {
    "title": "Learning Institutions",
    "groups": [
      {
        "heading": "",
        "links": [
          {
            "label": "Schools",
            "href": "/#schools"
          },
          {
            "label": "Colleges and universities",
            "href": "/#colleges"
          },
          {
            "label": "Teachers and educators",
            "href": "/#educators"
          },
          {
            "label": "Academic competitions",
            "href": "/#academic"
          },
          {
            "label": "Training institutions",
            "href": "/#institutes"
          }
        ]
      }
    ]
  },
  {
    "title": "For Business",
    "groups": [
      {
        "heading": "",
        "links": [
          {
            "label": "Corporate training",
            "href": "/#training"
          },
          {
            "label": "Employee onboarding",
            "href": "/#onboarding"
          },
          {
            "label": "Team building",
            "href": "/#teams"
          },
          {
            "label": "Corporate competitions",
            "href": "/#competitions"
          },
          {
            "label": "Events and conferences",
            "href": "/#events"
          },
          {
            "label": "Organizational assessments",
            "href": "/#assessments"
          },
          {
            "label": "Contact support",
            "href": "/#contact"
          }
        ]
      }
    ]
  },
  {
    "title": "Resources",
    "groups": [
      {
        "heading": "",
        "links": [
          {
            "label": "Getting started",
            "href": "/#getting-started"
          },
          {
            "label": "Tournament guide",
            "href": "/#steps"
          },
          {
            "label": "Quiz resources",
            "href": "/quiz/explore"
          },
          {
            "label": "Help and frequently asked questions",
            "href": "/#faq"
          },
          {
            "label": "Contact support",
            "href": "/#contact"
          }
        ]
      }
    ]
  }
];
